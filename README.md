<div align="center">

# ProjIQ

**AI-Powered, Resume-Driven Technical Interview Preparation Platform.**  
Upload a resume PDF, lock focus onto one real project and one engineering track, and receive real-time, schema-validated technical interview questions grounded in your actual tech stack.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.13-009688?style=flat-square&logo=fastapi&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-Conditional_Routing-4F46E5?style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Upstash_TLS-DC382D?style=flat-square&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

**[Live Demo](https://proj-iq.vercel.app)** · [Features](#features) · [Architecture](#system-architecture) · [AI Pipeline](#ai-architecture) · [Concepts](#core-engineering-concepts) · [API Reference](#api-reference) · [Run Locally](#run-locally)

<br />

![ProjIQ Landing Page](./projiq-hero.jpg)

</div>

---

## Live Deployment

| Service | Platform | Live Endpoint |
| --- | --- | --- |
| **Frontend (SPA)** | Vercel CDN | https://proj-iq.vercel.app |
| **API Gateway / Backend** | Render (Docker) | https://projiq-backend.onrender.com/api/health |
| **AI Microservice** | Render (Docker) | https://projiq-ai-service.onrender.com/health |
| **Primary Database** | MongoDB Atlas | Cloud (AWS `ap-south-1`, TLS) |
| **Cache / Rate Limiter** | Upstash Redis | Managed Serverless Redis (TLS `rediss://`) |

> **Note:** Backend and AI services run on Render's free tier, so the very first request after inactivity may take 30–60 seconds to cold-start.

---

## Features

- **In-Memory PDF Resume Parsing:** Extracts structured project titles, descriptions, tech stacks, and implemented features strictly in RAM using `PyMuPDF` + `Gemini` structured JSON output—raw PDF files are **never written to disk or persisted**.
- **Single-Project, Single-Track Scoping:** Enforces focused interview sessions anchored to **1 project** and **1 engineering track** (`Technical Fundamentals`, `Backend Implementation`, or `System Architecture`) per request.
- **Real-Time SSE Question Streaming:** Streams LangGraph routing progress and Gemini generation updates over Server-Sent Events (`fetch` + `ReadableStream`) with Pydantic v2 validation before delivery.
- **Fault-Tolerant AI Generation:** Implements exponential backoff retries on transient `429`/`5xx`/`503` errors plus an **automatic non-streaming fallback** when an upstream SSE stream disconnects mid-response.
- **Hardened JWT Authentication:** `bcrypt` password hashing, `httpOnly` + `Secure` + `SameSite=None` cookies (no raw JWT exposed in JSON bodies), and **Redis-backed token revocation** on logout using SHA-256 hashed keys with matching TTL.
- **Atomic Distributed Rate Limiting:** Custom Redis Lua script (`INCR` + `EXPIRE` + `TTL`) enforces per-user and per-IP fixed-window limits with standard `X-RateLimit-*` and `Retry-After` headers.
- **Service-to-Service Protection:** Internal AI microservice endpoints require a shared `X-Internal-API-Key` verified with constant-time `hmac.compare_digest` to prevent direct public abuse and quota exhaustion.
- **Metadata-Only Observability:** Optional LangSmith tracing records operational metrics (model, latency, token usage, fallback flags, error class) without ever logging resume text, PII, or credentials.

<div align="center">

![ProjIQ Resume Upload Flow](./projiq-upload.jpg)

</div>

---

## System Architecture

ProjIQ separates web traffic, security enforcement, persistence, and LLM orchestration into **three independently deployable services**:

```mermaid
flowchart LR
    U["Browser (React 19 SPA)"] -->|"HTTPS + httpOnly Cookie + SSE"| BE["Express 5 API Gateway (Render)"]
    BE -->|"Mongoose (TLS)"| DB[("MongoDB Atlas<br/>Users & Projects")]
    BE -->|"ioredis Lua Script (TLS)"| RD[("Upstash Redis<br/>Rate Limits & Revoked JWTs")]
    BE -->|"X-Internal-API-Key + REST/SSE"| AI["FastAPI AI Service (Render)"]
    AI -->|"In-Memory Bytes"| PDF["PyMuPDF Text Extractor"]
    AI -->|"Conditional Routing"| LG["LangGraph Pipeline"]
    LG -->|"Structured JSON + Stream"| GM["Google Gemini API"]
    AI -.->|"Metadata-Only Traces"| LS["LangSmith Observability"]
```

### Architectural Responsibilities

1. **Frontend (`frontend/`)** — React 19 SPA handling client-side routing (`vercel.json` rewrite for deep links), protected route guards, PDF upload UX, and progressive SSE rendering via `fetch` + `ReadableStream` (since `EventSource` does not support `POST` bodies).
2. **API Gateway (`backend/`)** — Express 5 server enforcing `trust proxy`, `helmet` security headers, strict origin-validated CORS with credentials, `100kb` JSON body limits, multipart PDF magic-byte (`%PDF-`) validation, ownership-checked MongoDB CRUD, Redis rate limiting, and unbuffered SSE proxying (`X-Accel-Buffering: no`).
3. **AI Microservice (`ai_service/`)** — Python 3.13 / FastAPI service isolated behind `X-Internal-API-Key` authentication, responsible for RAM-only PDF parsing, prompt isolation, LangGraph routing, Gemini calls with retries/fallbacks, and Pydantic v2 output validation.

---

## AI Architecture

Every AI operation is schema-constrained and isolated so the system avoids hallucinated stacks, oversized prompts, and broken JSON responses:

```mermaid
flowchart TD
    subgraph Extraction["1. Resume Project Extraction (/extract-projects)"]
        A1["PDF Bytes (RAM only)"] --> A2["PyMuPDF Text Extraction"]
        A2 --> A3["Gemini Structured Output (ResumeProjects)"]
        A3 --> A4["Pydantic v2 Validation"]
    end

    subgraph Generation["2. Question Generation (/generate-questions/stream)"]
        B1["Selected Project + Track"] --> B2["LangGraph Conditional Router"]
        B2 -->|"Technical Fundamentals"| N1["fundamentals_node"]
        B2 -->|"Backend Implementation"| N2["backend_node"]
        B2 -->|"System Architecture"| N3["architecture_node"]
        N1 --> G1["Gemini generate_content_stream()"]
        N2 --> G1
        N3 --> G1
        G1 -->|"SSE event: progress"| SSE["Client Stream"]
        G1 -->|"On mid-stream error / invalid JSON"| FB["Fallback: generate_structured() (3 retries)"]
        G1 -->|"Valid full JSON"| V["Pydantic QuestionSet Validation"]
        FB --> V
        V -->|"SSE event: final"| SSE
    end
```

### Prompt & Pipeline Design Decisions
- **Category-Specific Prompts:** Each track loads its own dedicated prompt module (`technical_fundamentals.py`, `backend_implementation.py`, `system_architecture.py`), reducing token overhead and keeping questions sharply aligned to the chosen track.
- **Deterministic Routing:** `question_graph.py` routes to **strictly one** LangGraph node per request and emits the routed node name immediately via SSE (`{"stage": "routed", "node": "..."}`).
- **Schema-First LLM Outputs:** Both extraction (`ResumeProjects`) and generation (`QuestionSet`) pass strict Pydantic v2 JSON schemas to Gemini (`response_schema` + `response_mime_type="application/json"`) and re-validate before returning data.
- **Resilient Streaming Contract:** The stream emits `progress` events during chunking and only emits `final` after full JSON validation succeeds; if streaming fails mid-flight or produces incomplete JSON, it transparently falls back to non-streaming generation so users receive complete questions instead of a broken stream.

---

## Core Engineering Concepts

| Concept | Implementation in ProjIQ | Engineering Trade-Off / Why It Matters |
| --- | --- | --- |
| **Atomic Distributed Rate Limiting** | Custom `ioredis` Lua script (`INCR`, `EXPIRE`, `TTL`) executed atomically on Redis | Prevents race conditions between `INCR` and `EXPIRE` so keys can never leak without TTLs under concurrent traffic. |
| **Fail-Closed vs. Fail-Open Policies** | AI endpoints **fail closed** (`503`) if Redis is down; Auth endpoints **fail open** | Protects expensive Gemini API quota from unbounded abuse during outages without locking users out of login unnecessarily. |
| **Stateless Auth + Stateful Revocation** | JWT in `httpOnly` cookie + SHA-256 token blacklist in Redis with remaining-lifetime TTL | Keeps normal requests fast while ensuring logged-out tokens are immediately invalidated across restarts and replicas. |
| **Zero-Disk PII Handling** | `multer` memory storage → `FormData` `Blob` → `PyMuPDF` stream in RAM | Eliminates orphaned resume files on disk and reduces sensitive data retention to extracted project metadata only. |
| **Defense-in-Depth Input Validation** | `%PDF-` magic-byte header check, `5 MB` upload cap, `100kb` JSON limit, Mongoose ObjectId checks, user ownership filters | Blocks spoofed file extensions, oversized payloads, and horizontal privilege escalation (IDOR) across projects. |
| **Timing-Safe Internal Auth** | `X-Internal-API-Key` verified using `hmac.compare_digest` in FastAPI | Prevents direct public calls to the AI microservice and mitigates timing side-channel attacks. |
| **Graceful Degradation** | Transient retry with backoff + non-streaming fallback inside `gemini_service.py` | Eliminates user-facing `STREAM_ERROR` failures when upstream LLM streaming connections drop mid-response. |
| **Privacy-Safe Observability** | `trace_ai_operation` context manager wrapping LangSmith | Tracks latency, token counts, chunk counts, and error classes without ever transmitting resume text or secrets. |

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, JavaScript (ES Modules), React Router, Tailwind CSS v4 |
| **Backend / API Gateway** | Node.js 22, Express 5, Mongoose, `bcrypt`, `jsonwebtoken`, `multer`, `ioredis`, `helmet`, `cors` |
| **AI Microservice** | Python 3.13, FastAPI, Pydantic v2, Google Gen AI SDK (`google-genai`), LangGraph, PyMuPDF, LangSmith, Uvicorn |
| **Data & Caching** | MongoDB Atlas (MongoDB 8), Upstash Redis (Redis 7 with TLS) |
| **Deployment & DevOps** | Docker, Docker Compose, Vercel, Render |

---

## API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Rate Limit | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `20 / 15m` (IP) | Create user account, issue `httpOnly` JWT cookie |
| `POST` | `/api/auth/login` | Public | `20 / 15m` (IP) | Authenticate credentials, issue `httpOnly` JWT cookie |
| `GET` | `/api/auth/me` | Required | — | Restore current authenticated user session |
| `POST` | `/api/auth/logout` | Public | — | Revoke JWT in Redis (`revoked:<sha256>`) and clear cookie |

### Resume & Projects (`/api/resume`, `/api/projects`)
| Method | Endpoint | Auth | Rate Limit | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/resume/upload` | Required | `3 / 15m` (User) | Upload PDF (`resume` field, max `5 MB`), extract via AI, persist projects |
| `GET` | `/api/projects` | Required | — | List authenticated user's projects (newest first) |
| `POST` | `/api/projects` | Required | — | Manually create a project entry |
| `GET` | `/api/projects/:id` | Required | — | Fetch a single owned project |
| `DELETE` | `/api/projects/:id` | Required | — | Delete an owned project |

### Question Generation & Health
| Method | Endpoint | Auth | Rate Limit | Description |
| --- | --- | --- | --- | --- |
| `POST` | `/api/questions/stream` | Required | `5 / 15m` (User) | Stream SSE `progress` + validated `final` questions for 1 project & 1 track |
| `GET` | `/api/health` | Public | — | Backend liveness probe |

---

## Repository Structure

```text
ProjIQ/
├── ai_service/                  # FastAPI + LangGraph + Gemini microservice
│   ├── app/
│   │   ├── graph/               # Conditional routing graph (question_graph.py)
│   │   ├── prompts/             # Isolated prompts per track & extraction
│   │   ├── services/            # Gemini retries/fallback, PyMuPDF, LangSmith tracing
│   │   ├── config.py            # Typed environment settings
│   │   ├── main.py              # FastAPI routes, internal auth guard, SSE emitter
│   │   └── schemas.py           # Pydantic v2 schemas (ResumeProjects, QuestionSet)
│   ├── Dockerfile
│   └── requirements.txt
├── backend/                     # Express 5 API Gateway
│   ├── src/
│   │   ├── config/              # Env config, MongoDB, Redis (TLS + masked logs)
│   │   ├── middleware/          # Auth/revocation, Lua rate limiter, Multer, errors
│   │   ├── models/              # Mongoose User & Project schemas
│   │   ├── routes/              # auth, resume, projects, questions
│   │   └── app.js               # Helmet, CORS, trust proxy, route mounting
│   ├── Dockerfile
│   └── package.json
├── frontend/                    # React 19 + Vite SPA
│   ├── src/                     # Pages, contexts, API client, UI components
│   ├── vercel.json              # SPA deep-link rewrite rules
│   └── package.json
├── docker-compose.yml           # Full local multi-container stack
├── .env.example                 # Root environment variable template
└── README.md
```

---

## Run Locally

### Option 1: Docker Compose (Recommended)

```bash
git clone https://github.com/Chandni123-rawat/ProjIQ.git
cd ProjIQ
cp .env.example .env
# Edit .env and set JWT_SECRET and GEMINI_API_KEY
docker compose up -d --build
```

- **Frontend:** `http://127.0.0.1:5176`
- **Backend API:** `http://127.0.0.1:5005/api/health`
- **AI Service:** `http://127.0.0.1:8005/health`

### Option 2: Run Services Individually

- **Prerequisites:** Node.js 22+, Python 3.13+, MongoDB, Redis, and a Google Gemini API key.
- Copy each service's `.env.example` to `.env`, configure `MONGODB_URI`, `REDIS_URL`, `JWT_SECRET`, `INTERNAL_API_KEY`, and `GEMINI_API_KEY`, then start:
  - `ai_service`: `uvicorn app.main:app --host 127.0.0.1 --port 8005 --reload`
  - `backend`: `npm install && npm run dev`
  - `frontend`: `npm install && npm run dev`

---

## Key Environment Variables

| Service | Variable | Purpose |
| --- | --- | --- |
| `backend` | `MONGODB_URI` | MongoDB Atlas or local connection string |
| `backend` | `REDIS_URL` | Upstash (`rediss://...`) or local Redis URL |
| `backend` | `JWT_SECRET` | Secret used to sign/verify session cookies |
| `backend` | `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS (no trailing `/`) |
| `backend` | `AI_SERVICE_URL` | Base URL of the FastAPI AI microservice |
| `backend` & `ai_service` | `INTERNAL_API_KEY` | Shared secret for `X-Internal-API-Key` service auth |
| `ai_service` | `GEMINI_API_KEY` | Google Gemini API key |
| `ai_service` | `GEMINI_MODEL` | Model identifier (default: `gemini-3.5-flash-lite`) |
| `ai_service` | `LANGSMITH_API_KEY` | Optional metadata-only observability tracing |

---

## Known Limitations & Roadmap

- **Text-Based PDFs Only:** Scanned image-only PDFs without selectable text are rejected with `422` (OCR is not yet implemented).
- **No Persistent Question History:** Generated questions are streamed per session rather than saved in MongoDB for longitudinal review.
- **Cold Starts on Free Tier:** Render free instances spin down when idle; moving to always-on compute or warmers eliminates initial latency.
- **Planned Improvements:** Asynchronous job queue for large batch extractions, saved mock-interview history with answer evaluation, and automated CI test pipeline (GitHub Actions).

---

<div align="center">

Built by **Chandni Rawat** · [GitHub](https://github.com/Chandni123-rawat) · [Live App](https://proj-iq.vercel.app)

</div>
