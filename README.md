# ProjIQ — AI-Powered Project Interview Preparation Platform for Freshers

ProjIQ helps freshers prepare for technical interviews grounded in the real engineering projects listed on their resumes.

## Main Features

- **JWT Authentication**: Register, log in, restore session, and log out with `bcrypt` password hashing and `httpOnly` cookies.
- **In-Memory PDF Resume Extraction**: Upload a resume PDF (`PyMuPDF` + `Gemini` structured output) to extract projects without permanently storing the original PDF.
- **Single-Project & Single-Category Focus**: Select **strictly one** project and **strictly one** question category (`Technical Fundamentals`, `Backend Implementation`, or `System Architecture`) per session.
- **LangGraph Conditional Routing + SSE Streaming**: Routes only to the selected category node and streams progress + Pydantic-validated questions over Server-Sent Events (`fetch` + `ReadableStream`).
- **Redis Fixed-Window Rate Limiting**: Custom `ioredis` Lua script (`INCR`, `EXPIRE`, `TTL`) limiting resume extraction (`3 / 15m`) and question generation (`5 / 15m`) per user, failing closed on Redis outages.
- **LangSmith Observability & Offline Evaluation**: Configurable metadata-only tracing plus an offline golden-dataset, trajectory, and rubric evaluation suite.

## Tech Stack

- **Frontend**: React 19, Vite, JavaScript, React Router, Tailwind CSS v4, ReactBits-style components (`SpotlightCard`, `FadeContent`)
- **API Gateway & Backend**: Node.js, Express 5 (ES modules), Mongoose, `bcrypt`, `jsonwebtoken`, `multer`, `ioredis`
- **AI Microservice**: Python 3.13, FastAPI, Pydantic v2, Google Gen AI SDK (`google-genai`), LangGraph, PyMuPDF, LangSmith, Uvicorn
- **Databases & Infra**: MongoDB 8, Redis 7, Docker & Docker Compose

## Architecture Overview

```text
Browser (React :5176)
   │  httpOnly JWT cookie + fetch ReadableStream SSE
   ▼
Express API Gateway (:5005 -> :5000)
   ├── MongoDB (mongo:27017/projiq) — Users & Extracted Projects
   ├── Redis (redis:6379) — Fixed-window per-user rate limits
   └── FastAPI AI Service (http://ai-service:8000)
          ├── PyMuPDF (RAM-only PDF text extraction)
          ├── LangGraph (1 conditional node per request)
          ├── Google Gemini (structured JSON + streaming)
          └── LangSmith (optional metadata-only traces)
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full architecture breakdown.

## Prerequisites

- **With Docker**: Docker Desktop (with Docker Compose v2)
- **Without Docker**: Node.js 22+, Python 3.13+, MongoDB, and Redis
- **External Credentials**: A Google Gemini API key (`GEMINI_API_KEY`) for live AI extraction and question generation (optional `LANGSMITH_API_KEY` for tracing).

## Environment Setup

Copy `.env.example` to `.env` at the project root (for Docker Compose) or in each service directory (for non-Docker local runs), and fill in `JWT_SECRET` and `GEMINI_API_KEY`. Never commit `.env` files.

## How to Run with Docker Compose

```powershell
cd ProjIQ
copy .env.example .env
# Edit .env and set JWT_SECRET and GEMINI_API_KEY
docker compose up -d --build
```

Open `http://127.0.0.1:5176/` in your browser. See [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) for non-Docker instructions and troubleshooting.

## Documentation

- **API Documentation**: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- **Architecture**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- **Local Setup**: [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md)
- **Port Registry**: [PORTS.md](PORTS.md) and [docs/PORTS.md](docs/PORTS.md)
- **Phase Reports**: [PHASE_1_REPORT.md](docs/PHASE_1_REPORT.md), [PHASE_2_REPORT.md](docs/PHASE_2_REPORT.md), [PHASE_3_REPORT.md](docs/PHASE_3_REPORT.md), [PHASE_4_REPORT.md](docs/PHASE_4_REPORT.md), [PHASE_5_REPORT.md](docs/PHASE_5_REPORT.md)

## Known Limitations

- `GEMINI_API_KEY` is required for live PDF project extraction and question generation; without it, AI endpoints return `503 GEMINI_NOT_CONFIGURED` (offline tests mock Gemini responses).
- Scanned image-only PDFs without selectable text are rejected with `422` (no OCR).
- Token revocation on logout uses an in-memory set in Express (clears on backend restart; cookies expire naturally).
