from __future__ import annotations

import json
import logging
import time
from contextlib import asynccontextmanager
from datetime import date
from uuid import UUID, uuid4
from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import func, select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from .authorization.engine import Facts, policy_engine
from .core import decode_access_token, encode_access_token, hash_password, settings, verify_password
from .db import Base, engine, get_session
from .mailer import send_assignment
from .models import Priority, Project, ProjectMember, ProjectStatus, Task, TaskStatus, User

class JsonFormatter(logging.Formatter):
    def format(self, record):
        out = {"ts": self.formatTime(record), "level": record.levelname, "logger": record.name, "msg": record.getMessage()}
        out.update(getattr(record, "extra_fields", {}))
        if record.exc_info: out["exc"] = self.formatException(record.exc_info)
        return json.dumps(out, default=str)

_handler = logging.StreamHandler(); _handler.setFormatter(JsonFormatter())
log = logging.getLogger("taskora"); log.handlers = [_handler]; log.setLevel(settings().log_level.upper()); log.propagate = False

@asynccontextmanager
async def lifespan(_: FastAPI):
    if settings().auto_create_tables:
        try: Base.metadata.create_all(engine)
        except Exception: log.exception("create_all failed at startup; /api/ready will report DB state")
    yield

app = FastAPI(title="Taskora API", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings().cors_allowlist, allow_methods=["GET", "POST", "PATCH", "DELETE"], allow_headers=["Authorization", "Content-Type"], allow_credentials=False)

SECURITY_HEADERS = {"X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'"}

@app.middleware("http")
async def request_context(request: Request, call_next):
    rid = request.headers.get("x-request-id", "")[:64] or uuid4().hex
    request.state.request_id = rid; start = time.perf_counter()
    try: response = await call_next(request)
    except Exception:
        log.exception("unhandled error", extra={"extra_fields": {"request_id": rid, "path": request.url.path}})
        response = JSONResponse(status_code=500, content={"error": {"message": "Internal server error", "request_id": rid}})
    response.headers["X-Request-ID"] = rid
    for k, v in SECURITY_HEADERS.items(): response.headers.setdefault(k, v)
    log.info("request", extra={"extra_fields": {"request_id": rid, "method": request.method, "path": request.url.path, "status": response.status_code, "ms": round((time.perf_counter() - start) * 1000, 1)}})
    return response

# shortcut: in-process limiter, per worker; use a shared store (Redis) or gateway limits with several replicas.
_attempts: dict[str, list[float]] = {}
def rate_limited(key: str) -> bool:
    now = time.monotonic(); hits = [t for t in _attempts.get(key, []) if now - t < 60]
    if len(_attempts) > 10000: _attempts.clear()
    limited = len(hits) >= settings().login_rate_limit
    if not limited: hits.append(now)
    _attempts[key] = hits; return limited

def data(value, meta=None):
    body = {"data": value}
    if meta is not None: body["meta"] = meta
    return body

class Register(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
class Login(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
class ProjectWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=5000)
class ProjectPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str | None = Field(default=None, min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=5000)
    status: ProjectStatus | None = None
class TaskWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=10000)
    assignee_id: UUID | None = None
    priority: Priority = Priority.MEDIUM
    due_date: date | None = None
class TaskPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=10000)
    assignee_id: UUID | None = None
    priority: Priority | None = None
    status: TaskStatus | None = None
    due_date: date | None = None

def user_dto(user: User): return {"id": str(user.id), "name": user.name, "email": user.email}
def project_dto(project: Project): return {"id": str(project.id), "name": project.name, "description": project.description, "status": project.status, "owner_id": str(project.owner_id), "created_at": project.created_at, "updated_at": project.updated_at}
def task_dto(task: Task): return {"id": str(task.id), "project_id": str(task.project_id), "title": task.title, "description": task.description, "created_by": str(task.created_by), "assignee_id": str(task.assignee_id) if task.assignee_id else None, "priority": task.priority, "status": task.status, "due_date": task.due_date, "created_at": task.created_at, "updated_at": task.updated_at}

def principal(authorization: str = Header(default=""), db: Session = Depends(get_session)) -> User:
    if not authorization.startswith("Bearer "): raise HTTPException(401, "Authentication required")
    try: claims = decode_access_token(authorization[7:])
    except Exception: raise HTTPException(401, "Invalid access token")
    user = db.get(User, UUID(claims["sub"]))
    if not user: raise HTTPException(401, "Invalid access token")
    return user

def facts(db: Session, user: User, project: Project, task: Task | None = None, candidate: dict | None = None) -> Facts:
    member = db.get(ProjectMember, {"project_id": project.id, "user_id": user.id}) is not None
    candidate = candidate or {}
    merged = {k: getattr(task, k) for k in ("title", "description", "assignee_id", "due_date")} if task else {}
    merged.update({k:v for k,v in candidate.items() if v is not None})
    valid = bool(merged.get("assignee_id") and merged.get("title") and str(merged.get("description") or "").strip() and merged.get("due_date"))
    return Facts(True, member, project.owner_id == user.id, bool(task and task.created_by == user.id), bool(task and task.assignee_id == user.id), bool(task and task.status == TaskStatus.TODO), valid, valid)

def visible_project(db: Session, user: User, project_id: UUID) -> Project:
    project = db.scalar(select(Project).join(ProjectMember).where(Project.id == project_id, ProjectMember.user_id == user.id))
    if not project: raise HTTPException(404, "Project not found")
    return project

@app.exception_handler(StarletteHTTPException)
async def api_error(_: Request, exc: StarletteHTTPException): return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.detail}})
@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    details = [{"field": ".".join(str(p) for p in e["loc"][1:]), "message": e["msg"]} for e in exc.errors()]
    return JSONResponse(status_code=422, content={"error": {"message": "Validation failed", "details": details}})
@app.get("/health")
@app.get("/health/live")
def live(): return {"data": {"status": "ok"}}
@app.get("/api/ready")
@app.get("/ready")
def ready(db: Session = Depends(get_session)):
    try: db.execute(text("SELECT 1"))
    except Exception:
        log.exception("readiness check failed"); return JSONResponse(status_code=503, content={"error": {"message": "Database unavailable"}})
    return {"data": {"status": "ready"}}

@app.post("/api/v1/auth/register", status_code=201)
def register(payload: Register, db: Session = Depends(get_session)):
    # shortcut: the 409 reveals whether an email exists; revisit with email verification.
    user = User(name=payload.name, email=str(payload.email).lower(), password_hash=hash_password(payload.password)); db.add(user)
    try: db.commit()
    except IntegrityError: db.rollback(); raise HTTPException(409, "Email already registered")
    return data(user_dto(user))
@app.post("/api/v1/auth/login")
def login(payload: Login, request: Request, db: Session = Depends(get_session)):
    if rate_limited(f"{request.client.host if request.client else '-'}:{str(payload.email).lower()}"): raise HTTPException(429, "Too many attempts, try again later")
    user = db.scalar(select(User).where(User.email == str(payload.email).lower()))
    if not user or not verify_password(payload.password, user.password_hash): raise HTTPException(401, "Invalid email or password")
    token = encode_access_token(user.id, UUID(int=0))
    return data({"access_token": token, "token_type": "bearer", "user": user_dto(user)})
@app.get("/api/v1/auth/me")
def me(user: User = Depends(principal)): return data(user_dto(user))

@app.post("/api/v1/projects", status_code=201)
def create_project(payload: ProjectWrite, user: User = Depends(principal), db: Session = Depends(get_session)):
    project = Project(name=payload.name, description=payload.description, owner_id=user.id); db.add(project); db.flush(); db.add(ProjectMember(project_id=project.id, user_id=user.id)); db.commit(); return data(project_dto(project))
@app.get("/api/v1/projects")
def list_projects(page: int = 1, limit: int = 20, user: User = Depends(principal), db: Session = Depends(get_session)):
    if not 1 <= limit <= 100 or page < 1: raise HTTPException(422, "Invalid pagination")
    query = select(Project).join(ProjectMember).where(ProjectMember.user_id == user.id).order_by(Project.created_at.desc(), Project.id.desc())
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    rows = db.scalars(query.offset((page-1)*limit).limit(limit)).all(); return data([project_dto(x) for x in rows], {"page":page,"limit":limit,"total":total})
@app.get("/api/v1/projects/{project_id}")
def get_project(project_id: UUID, user: User = Depends(principal), db: Session = Depends(get_session)): return data(project_dto(visible_project(db,user,project_id)))
@app.patch("/api/v1/projects/{project_id}")
def patch_project(project_id: UUID, payload: ProjectPatch, user: User = Depends(principal), db: Session = Depends(get_session)):
    project=visible_project(db,user,project_id)
    if not policy_engine.can("project.update",facts(db,user,project)): raise HTTPException(403,"Action not permitted")
    changes=payload.model_dump(exclude_unset=True)
    if not changes: raise HTTPException(422,"Empty update")
    for key,value in changes.items(): setattr(project,key,value)
    db.commit(); return data(project_dto(project))

@app.delete("/api/v1/projects/{project_id}", status_code=204)
def delete_project(project_id: UUID, user: User = Depends(principal), db: Session = Depends(get_session)):
    project=visible_project(db,user,project_id)
    if not policy_engine.can("project.delete",facts(db,user,project)): raise HTTPException(403,"Action not permitted")
    db.delete(project); db.commit()

def visible_task(db: Session, user: User, task_id: UUID) -> tuple[Task, Project]:
    task = db.get(Task, task_id)
    if not task: raise HTTPException(404, "Task not found")
    return task, visible_project(db, user, task.project_id)  # non-members get 404, not 403

def check_assignee(db: Session, project_id: UUID, assignee_id: UUID | None):
    if assignee_id and db.get(ProjectMember, {"project_id": project_id, "user_id": assignee_id}) is None: raise HTTPException(422, "Assignee must be a project member")

def notify_assignee(bg: BackgroundTasks, db: Session, actor: User, task: Task, project: Project):
    if task.assignee_id and task.assignee_id != actor.id and (a := db.get(User, task.assignee_id)):
        bg.add_task(send_assignment, a.email, task.title, project.name)

@app.post("/api/v1/projects/{project_id}/tasks", status_code=201)
def create_task(project_id: UUID, payload: TaskWrite, bg: BackgroundTasks, user: User = Depends(principal), db: Session = Depends(get_session)):
    project=visible_project(db,user,project_id)
    if not policy_engine.can("task.create",facts(db,user,project)): raise HTTPException(403,"Action not permitted")
    check_assignee(db, project.id, payload.assignee_id)
    task=Task(project_id=project.id, created_by=user.id, **payload.model_dump()); db.add(task); db.commit()
    notify_assignee(bg, db, user, task, project)
    return data(task_dto(task))
@app.get("/api/v1/projects/{project_id}/tasks")
def list_tasks(project_id: UUID, page: int = 1, limit: int = 20, status: TaskStatus | None = None, user: User = Depends(principal), db: Session = Depends(get_session)):
    if not 1 <= limit <= 100 or page < 1: raise HTTPException(422, "Invalid pagination")
    visible_project(db,user,project_id)
    query = select(Task).where(Task.project_id == project_id)
    if status: query = query.where(Task.status == status)
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    rows = db.scalars(query.order_by(Task.created_at.desc(), Task.id.desc()).offset((page-1)*limit).limit(limit)).all()
    return data([task_dto(x) for x in rows], {"page":page,"limit":limit,"total":total})
@app.get("/api/v1/tasks/{task_id}")
def get_task(task_id: UUID, user: User = Depends(principal), db: Session = Depends(get_session)): return data(task_dto(visible_task(db,user,task_id)[0]))
@app.patch("/api/v1/tasks/{task_id}")
def patch_task(task_id: UUID, payload: TaskPatch, bg: BackgroundTasks, user: User = Depends(principal), db: Session = Depends(get_session)):
    task, project = visible_task(db,user,task_id)
    changes=payload.model_dump(exclude_unset=True)
    if not changes: raise HTTPException(422,"Empty update")
    action = "task.complete" if changes.get("status") == TaskStatus.COMPLETED else "task.update"
    if not policy_engine.can(action,facts(db,user,project,task,changes)): raise HTTPException(403,"Action not permitted or task is missing assignee, description or due date")
    if "assignee_id" in changes: check_assignee(db, project.id, changes["assignee_id"])
    old_assignee = task.assignee_id
    for key,value in changes.items(): setattr(task,key,value)
    db.commit()
    if task.assignee_id != old_assignee: notify_assignee(bg, db, user, task, project)
    return data(task_dto(task))
@app.delete("/api/v1/tasks/{task_id}", status_code=204)
def delete_task(task_id: UUID, user: User = Depends(principal), db: Session = Depends(get_session)):
    task, project = visible_task(db,user,task_id)
    if not policy_engine.can("task.delete",facts(db,user,project,task)): raise HTTPException(403,"Action not permitted")
    db.delete(task); db.commit()
