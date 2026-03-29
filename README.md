# PropSearch 🇳🇵

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql)](https://www.postgresql.org/)

PropSearch is a premium real-estate platform engineered for the Nepalese market. It features a high-performance **FastAPI** backend, **PostgreSQL** with GIN-indexed full-text search, and a beautiful **React** glassmorphic UI.

---

## 🏗️ Architectural Excellence

This project follows senior engineering best practices with a focus on **Separation of Concerns**, **Scalability**, and **Maintainability**:

-   **Controller/Router Layer**: Thin routers handling only HTTP serialization and authentication.
-   **Service Layer**: All business logic, authorization checks, and data orchestration reside here.
-   **Data Repository Layer**: Isolated database logic using SQLAlchemy Async, ensuring the DB engine details don't leak into business logic.
-   **Type Safety**: End-to-end type safety using Pydantic (Backend) and TypeScript (Frontend).

---

## 🛠️ Setup & Execution

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"

# Configure Environment
# Create .env in /backend with:
# DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/propsearch
# SECRET_KEY=your_secret_key
# SEED_PASSWORD=Venue@9821
# API_BASE_URL=http://localhost:8000
# CORS_ORIGINS=["http://localhost:5173", "http://localhost:3000"]
```

### 2. Frontend Setup
```bash
cd frontend
npm install

# Create .env in /frontend with:
# VITE_API_URL=http://localhost:8000

npm run dev
```

### 3. Database Initialization & Seeding

---

## 🧪 Testing Suite

We use `pytest` with a dedicated PostgreSQL test database for high-fidelity integration testing.
```bash
cd backend
# Automated tests verify 404 handling, search filters, and empty states
pytest tests/test_listings.py
```

---

## 📖 API Reference (Production Examples)

**Search Properties by District:**
```bash
curl "http://localhost:8000/listings?district=Kathmandu&price_max=25000000"
```

**Fuzzy Keyword Search:**
```bash
curl "http://localhost:8000/listings?keyword=apartment+in+lalitpur"
```

**Authentication (JWT):**
```bash
curl -X POST http://localhost:8000/auth/token \
  -H "Content-Type: application/json" \
  -d '{"email": "aabiskar98@gmail.com", "password": "Venue@9821"}'
```

---

## 📁 Project Structure

```text
├── backend
│   ├── app
│   │   ├── listings (Router, Service, Repository, Schemas)
│   │   ├── auth (Identity Management)
│   │   ├── core (Global Constants & Config)
│   ├── tests (Integration & Unit Tests)
│   └── scripts (Seeding)
└── frontend
    ├── src
    │   ├── api (Abstracted API calls)
    │   ├── components (Reusable UI)
    │   ├── pages (Route Views)
    │   └── constants (Centralized Localization)
```

---
*Developed with focus on performance, security, and elegant Nepal-specific localization.*
