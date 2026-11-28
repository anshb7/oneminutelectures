# Content API for Railway (or any container host).
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    # Run from source: config.py finds skills/ relative to src/, so the package is not pip-installed.
    PYTHONPATH=/app/src \
    # Production by default; OMLGEN_PROD_DATABASE_URL must be set on the host or startup fails loudly.
    OMLGEN_ENV=prod \
    # Marks a deployed server: OMLGEN_ENV=dev here (e.g. pasted from a local .env) stops with a clear error.
    OMLGEN_DEPLOYED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY src ./src
COPY skills ./skills

# Unprivileged user.
RUN useradd --create-home --uid 1000 app
USER app

# Railway provides $PORT. One worker on purpose: generation runs in a background thread inside the
# process, and a second worker would mark the first one's in-progress runs as failed on startup.
CMD ["sh", "-c", "exec uvicorn omlgen.api:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1 --proxy-headers --forwarded-allow-ips='*'"]
