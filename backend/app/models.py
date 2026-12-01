from __future__ import annotations

from datetime import date, datetime
from enum import Enum
from uuid import UUID, uuid4
from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, ForeignKeyConstraint, String, Text, func
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import Mapped, mapped_column
from .db import Base


class ProjectStatus(str, Enum): ACTIVE = "ACTIVE"; ARCHIVED = "ARCHIVED"
class TaskStatus(str, Enum): TODO = "TODO"; IN_PROGRESS = "IN_PROGRESS"; COMPLETED = "COMPLETED"
class Priority(str, Enum): LOW = "LOW"; MEDIUM = "MEDIUM"; HIGH = "HIGH"

# factories: a mapped_column object can't be shared between tables
def UUID_PK(): return mapped_column(PG_UUID(as_uuid=True), primary_key=True, default=uuid4)
def Timestamp(): return mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class User(Base):
    __tablename__ = "users"
    id: Mapped[UUID] = UUID_PK()
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(254), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = Timestamp()
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class Project(Base):
    __tablename__ = "projects"
    __table_args__ = (CheckConstraint("length(btrim(name)) > 0", name="project_name_nonempty"),)
    id: Mapped[UUID] = UUID_PK()
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    owner_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    status: Mapped[ProjectStatus] = mapped_column(String(16), nullable=False, default=ProjectStatus.ACTIVE)
    created_at: Mapped[datetime] = Timestamp()
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class ProjectMember(Base):
    __tablename__ = "project_members"
    project_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True)
    user_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), primary_key=True, index=True)
    joined_at: Mapped[datetime] = Timestamp()


class Task(Base):
    __tablename__ = "tasks"
    __table_args__ = (
        CheckConstraint("length(btrim(title)) > 0", name="task_title_nonempty"),
        CheckConstraint("status != 'COMPLETED' OR (assignee_id IS NOT NULL AND due_date IS NOT NULL AND length(btrim(coalesce(description,''))) > 0)", name="completed_task_complete"),
        ForeignKeyConstraint(["project_id", "assignee_id"], ["project_members.project_id", "project_members.user_id"], name="task_assignee_is_member"),
    )
    id: Mapped[UUID] = UUID_PK()
    project_id: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(180), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    created_by: Mapped[UUID] = mapped_column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    assignee_id: Mapped[UUID | None] = mapped_column(PG_UUID(as_uuid=True), nullable=True, index=True)
    priority: Mapped[Priority] = mapped_column(String(16), nullable=False, default=Priority.MEDIUM)
    status: Mapped[TaskStatus] = mapped_column(String(16), nullable=False, default=TaskStatus.TODO)
    due_date: Mapped[date | None] = mapped_column(Date)
    created_at: Mapped[datetime] = Timestamp()
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

