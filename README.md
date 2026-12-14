# EduFlow AI

### AI-Powered Multi-Tenant Coaching Center Management SaaS

EduFlow AI is a modern coaching center management platform designed to simplify academic and administrative operations. It combines traditional management features with AI-powered assistance, intelligent document retrieval, and database-connected AI tools.

## Key Features

- Multi-tenant coaching center management
- User authentication and role-based access control
- Student and teacher management
- Course and batch management
- Student enrollment management
- Attendance tracking
- Fee management and payment history
- Examination and result management
- AI-powered conversational assistant
- Gemini function-calling AI agent
- Retrieval-Augmented Generation (RAG)
- Vector-based knowledge retrieval using pgvector
- Model Context Protocol (MCP) server
- Dashboard with academic and financial summaries

## Technology Stack

### Backend

- Python 3.12
- FastAPI
- SQLAlchemy (Async)
- PostgreSQL
- pgvector
- Alembic
- Pydantic Settings
- uv

### AI and Machine Learning

- Google Gemini API
- Gemini Function Calling
- Retrieval-Augmented Generation (RAG)
- HuggingFace Text Embeddings Inference
- Sentence Transformers
- Model Context Protocol (MCP)

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

### DevOps

- Docker
- Docker Compose
- Git and GitHub

---

## Project Structure

```text
eduflow-ai/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── integrations/
│   │   ├── modules/
│   │   └── mcp_server/
│   ├── alembic/
│   ├── scripts/
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

Install the following software before running the project:

- Python 3.12+
- Node.js 20+
- Docker Desktop
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/md-sshihab/eduflow-ai.git
cd eduflow-ai
```

### 2. Configure Environment Variables

Create the root `.env` file using the example:

```bash
cp .env.example .env
```

Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

Create the frontend environment file:

```bash
cp frontend/.env.example frontend/.env
```

Update the environment files with your own credentials.

Required backend variables include:

- `SECRET_KEY`
- `GEMINI_API_KEY`
- `DATABASE_URL`
- `GEMINI_MODEL`
- `EMBEDDING_URL`

Never commit actual `.env` files or API keys.

### 3. Run with Docker Compose

From the project root:

````bash
docker compose up --build -d

Apply database migrations after the services are healthy:

```bash
docker compose exec backend uv run alembic upgrade head

Apply database migrations after the services are healthy:


````

Check running services:

```bash
docker compose ps
```

View backend logs:

```bash
docker compose logs -f backend
```

### 4. Access the Application

| Service           | URL                        |
| ----------------- | -------------------------- |
| Frontend          | http://localhost:5173      |
| Backend API       | http://localhost:8001      |
| API Documentation | http://localhost:8001/docs |
| MCP HTTP Endpoint | http://localhost:8001/mcp  |
| Embedding Service | http://localhost:8091      |

### 5. Run Frontend Separately

```bash
cd frontend
npm install
npm run dev
```

### 6. Run Backend Separately

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8001
```

For local development, PostgreSQL and the embedding service must also be running and reachable using the URLs in `backend/.env`.

---

## AI Architecture

EduFlow AI integrates Google Gemini with database-backed tools and Retrieval-Augmented Generation (RAG) to provide intelligent academic assistance.

### 1. Gemini Integration

- Google Gemini API for natural language understanding and response generation.
- System prompts to guide the AI assistant.
- Multi-turn conversation support.
- Conversation history stored in PostgreSQL.

### 2. AI Agent and Function Calling

The AI agent can select and execute database-backed tools based on user requests.

Available tools:

- `get_student_info`: Retrieves student information.
- `get_attendance_report`: Retrieves attendance records.
- `check_fee_status`: Checks student fee information.
- `get_exam_result`: Retrieves examination results.

Tool execution uses the authenticated user's coaching center context.

### 3. Retrieval-Augmented Generation (RAG)

The knowledge management system supports document-based question answering.

RAG workflow:

1. Receive a knowledge document.
2. Split the document into smaller chunks.
3. Generate embeddings using the embedding service.
4. Store chunks and vector embeddings in PostgreSQL with pgvector.
5. Retrieve relevant chunks using vector similarity search.
6. Provide retrieved context to Gemini.
7. Generate a context-aware response.

Knowledge retrieval is scoped to the relevant coaching center.

### 4. Model Context Protocol (MCP)

EduFlow AI includes an MCP server that exposes application capabilities to MCP-compatible clients.

**Security note:** MCP tools/resources currently accept a center_id argument. Do not expose /mcp publicly or use it with real multi-tenant data until authentication and server-side tenant authorization are enforced.

MCP components:

**Tools**

- `get_student_info`
- `get_attendance_report`

**Resource**

- `coaching://center/{center_id}/profile`

**Prompt**

- `student_performance_analysis`

**Transports**

- Streamable HTTP
- Standard Input/Output (stdio)

HTTP endpoint:

```text
http://localhost:8001/mcp
```

---

## API Documentation

FastAPI automatically generates interactive API documentation.

After starting the backend, visit:

```text
http://localhost:8001/docs
```

Main API prefix:

```text
/api/v1
```

---

## Security

- JWT-based authentication.
- Password hashing.
- Role-based access control.
- Center-scoped data access.
- Environment-based secret configuration.
- Tenant-scoped knowledge retrieval.

---

## License

This project was developed as an academic final project.

---

## Running the Demo

1. Start Docker Desktop.
2. Configure the required environment variables.
3. Start the application:

```bash
docker compose up --build -d
```

4. Start the frontend development server:

```bash
cd frontend
npm install
npm run dev
```

5. Open the frontend in your browser:

```text
http://localhost:5173
```

6. Register a coaching center account.
7. Log in and explore the dashboard.
8. Explore student, teacher, course, batch, attendance, fee, payment, exam, and result management.
9. Open the AI Chat page to interact with the Gemini-powered assistant.

## Future Improvements

- Advanced analytics and reporting.
- More AI-powered academic insights.
- Improved notification system.
- Enhanced mobile responsiveness.
- Additional MCP tools and resources.

## Project Information

**Project Name:** EduFlow AI

**Project Type:** AI-Powered Multi-Tenant SaaS

**Purpose:** Academic and coaching center management.

**Developed for:** PHITRON Final Project

---

## Author

**Developer:** Md. Sofiullah Shihab

**GitHub:** https://github.com/md-sshihab

---

## Database Seeding

EduFlow AI includes a seed script to create a demo coaching center and its administrator account.

### Configure Demo Admin Credentials

The seed script requires two environment variables:

- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

### Run Database Migrations

Before running the seed script, apply all database migrations:

```bash
cd backend
uv run alembic upgrade head
```

---

## Submission Links

1. **GitHub Repository**
   https://github.com/md-sshihab/eduflow-ai

2. **Project Demo Video**
   [Watch Demo Video](https://drive.google.com/file/d/1A4POvqF3c0y5bL8BLHN1xqrEeFEmy80J/view?usp=drive_link)

3. **Live Backend API Documentation**
   https://eduflow-backend-ifk0.onrender.com/docs
