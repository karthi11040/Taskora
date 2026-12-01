from __future__ import annotations

from datetime import UTC, datetime
from uuid import UUID
import secrets
from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy import and_, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from .authorization.engine import Facts, policy_engine
from .core import decode_access_token, encode_access_token, hash_password, settings, verify_password
from .db import get_session
from .models import Priority, Project, ProjectMember, ProjectStatus, Task, TaskStatus, User

app = FastAPI(title="Taskora API", version="1.0.0")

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
    due_date: str | None = None
class TaskPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    title: str | None = Field(default=None, min_length=1, max_length=180)
    description: str | None = Field(default=None, max_length=10000)
    assignee_id: UUID | None = None
    priority: Priority | None = None
    status: TaskStatus | None = None
    due_date: str | None = None

def user_dto(user: User): return {"id": str(user.id), "name": user.name, "email": user.email}
def project_dto(project: Project): return {"id": str(project.id), "name": project.name, "description": project.description, "status": project.status, "owner_id": str(project.owner_id), "created_at": project.created_at, "updated_at": project.updated_at}
def task_dto(task: Task): return {"id": str(task.id), "project_id": str(task.project_id), "title": task.title, "description": task.description, "created_by": str(task.created_by), "assignee_id": str(task.assignee_id) if task.assignee_id else None, "priority": task.priority, "status": task.status, "due_date": task.due_date, "created_at": task.created_at, "updated_at": task.updated_at}

def principal(authorization: str = Header(), db: Session = Depends(get_session)) -> User:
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

@app.exception_handler(HTTPException)
async def api_error(_: Request, exc: HTTPException): return JSONResponse(status_code=exc.status_code, content={"error": {"message": exc.detail}})
@app.get("/health/live")
def live(): return {"data": {"status": "ok"}}

@app.post("/api/v1/auth/register", status_code=201)
def register(payload: Register, db: Session = Depends(get_session)):
    user = User(name=payload.name, email=str(payload.email).lower(), password_hash=hash_password(payload.password)); db.add(user)
    try: db.commit()
    except IntegrityError: db.rollback(); raise HTTPException(409, "Email already registered")
    return data(user_dto(user))
@app.post("/api/v1/auth/login")
def login(payload: Login, db: Session = Depends(get_session)):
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
