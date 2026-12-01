import logging
import smtplib
from email.message import EmailMessage
from .core import settings

log = logging.getLogger("taskora.mail")


def send_assignment(to: str, task_title: str, project_name: str) -> None:
    """Best-effort; runs as a background task so SMTP failures never fail the API call."""
    s = settings()
    if not s.smtp_host:
        log.info("mail skipped (SMTP_HOST unset): assignment to %s", to); return
    msg = EmailMessage()
    msg["From"], msg["To"], msg["Subject"] = s.smtp_from, to, f"Task assigned: {task_title}"
    msg.set_content(f'You were assigned "{task_title}" in project "{project_name}".\n{s.app_origin}')
    try:
        with smtplib.SMTP(s.smtp_host, s.smtp_port, timeout=10) as c:
            c.starttls()
            if s.smtp_user: c.login(s.smtp_user, s.smtp_password)
            c.send_message(msg)
    except Exception:
        log.exception("mail send failed to %s", to)
