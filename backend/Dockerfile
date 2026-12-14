
# Python 3.12 base image
FROM python:3.12-slim

# Working directory
WORKDIR /app

# Install uv
RUN pip install --no-cache-dir uv==0.13.9

# Copy dependency files
COPY pyproject.toml uv.lock ./

# Install dependencies without installing the project itself
RUN uv sync --frozen --no-dev --no-install-project

# Copy application source code
COPY . .

# Application port
EXPOSE 8000

# Start FastAPI application
CMD ["sh", "-c", "uv run --no-sync alembic upgrade head && uv run --no-sync uvicorn app.main:app --host 0.0.0.0 --port 8000"]