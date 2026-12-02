# Vercel entrypoint: import as a package so app/main.py's relative imports resolve.
from app.main import app  # noqa: F401
