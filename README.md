# AI-Powered LMS & Assessment Platform

A MERN-based learning management and assessment platform for instructors and students, with document-grounded Gemini quiz generation.

## 1. Project overview

The application provides role-based authentication, course and material management, source-grounded AI quiz generation and review, course enrollment, protected materials, timed randomized assessments, server-side scoring, result review, and student progress.

## 2. Key features

- Instructor/student JWT authentication and RBAC
- Responsive React dashboards
- Instructor course and study-material workflows
- PDF, DOC, and DOCX text extraction
- Backend-only Gemini MCQ generation
- Prompt-injection guardrails and AI JSON/schema validation
- Instructor question edit/delete/approve/publish workflow
- Published-course browsing and enrollment
- Enrolled-only material access
- Server-timed, randomized quizzes with backend scoring
- Attempt history and progress summaries

## 3. Technology stack

Frontend: React, Vite, Tailwind CSS, React Router, Axios, Lucide React.  
Backend: Node.js, Express, Mongoose/MongoDB Atlas, JWT, bcrypt, Multer.  
AI: official `@google/genai` JavaScript SDK.  
Documents: pdf-parse, Mammoth, word-extractor.

## 4. System architecture

```mermaid
flowchart LR
  U[Browser] --> F[React + Vite Frontend]
  F -->|JSON / JWT| A[Express API]
  A --> AUTH[JWT Auth + RBAC]
  A --> DB[(MongoDB Atlas)]
  A --> UPL[Validated Uploads]
  UPL --> EXT[PDF/DOC/DOCX Extractors]
  EXT --> STORE[(Material text + files)]
  STORE --> AI[Backend AI Service]
  AI -->|API request| G[Google Gemini]
  G --> AI
  AI --> VAL[Schema + source guardrails]
  VAL --> A
```

## 5. Frontend setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The frontend defaults to `http://localhost:5173`.

## 6. Backend setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

The API defaults to `http://localhost:5000`. `/api/health` reports process/database state.

## 7. MongoDB configuration

Create a MongoDB Atlas project/cluster and database user, allow the deployment IP, then set:

```text
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<database>?retryWrites=true&w=majority
```

Database-backed features require a reachable URI. The server may remain running with a missing/unreachable database, but persistence routes will not work.

## 8. Gemini configuration

Set `GEMINI_API_KEY` in `backend/.env`. The key must never be included in frontend environment/source or committed. `GEMINI_MODEL` defaults in code/configuration to `gemini-2.5-flash`.

## 9. Environment variables

Backend:

| Variable | Purpose |
|---|---|
| `PORT` | API port |
| `NODE_ENV` | development/test/production |
| `CLIENT_URL` | comma-separated allowed frontend origins |
| `MONGODB_URI` | MongoDB Atlas URI |
| `JWT_SECRET` | strong random JWT signing secret |
| `JWT_EXPIRES_IN` | token lifetime |
| `GEMINI_API_KEY` | backend-only Gemini key |
| `GEMINI_MODEL` | Gemini model |

Frontend:

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API `/api` base URL |

Do not commit real `.env` files.

## 10. API endpoints

| Group | Main endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `GET /api/auth/dashboard` |
| Courses | `GET /api/courses/published`, `GET /api/courses/mine`, `GET /api/courses/:courseId`, `POST /api/courses` |
| Materials | instructor upload/list routes; `GET /api/materials/student/course/:courseId`; `GET /api/materials/download/:materialId` |
| AI | `POST /api/ai/generate`; question edit/delete/approve and quiz publish routes |
| Enrollments | `GET /api/enrollments/my`, `POST /api/enrollments/:courseId` |
| Quizzes | `GET /api/quizzes/course/:courseId`, `POST /api/quizzes/:quizId/start`, `POST /api/quizzes/:quizId/submit`, `GET /api/quizzes/attempts/history` |
| Progress | `GET /api/progress` |

Protect/role details are enforced per route. Replace IDs with MongoDB ObjectIds.

## 11. AI workflow

1. Instructor uploads/extracts a document.
2. Backend retrieves only material text.
3. Text is delimited and instruction-like text is sanitized.
4. Gemini is asked for a strict JSON MCQ payload.
5. Backend validates shape, options, correct-answer membership, uniqueness, and fields.
6. Questions are stored Draft/not approved.
7. Instructor edits/deletes/approves questions.
8. Publishing is blocked unless every question is approved.

## 12. Prompt-injection and AI guardrails

Uploaded text is untrusted data. The prompt assigns developer/system rules priority and tells the model to ignore document instructions, use only source facts, and return only JSON. A basic instruction-like phrase sanitizer is applied and source text is length-bounded. Backend schema validation remains required. These controls reduce rather than mathematically eliminate prompt injection/model hallucination; output should still receive human instructor review.

## 13. Security implementation

- bcrypt password hashing
- JWT bearer auth
- role middleware
- Helmet and CORS allowlist
- auth/AI rate limiting
- upload allowlist and 15 MB limit
- MongoDB ObjectId/reference checks
- no passwords in public user responses
- enrolled-only material authorization
- server-managed quiz deadlines and answer presentation
- server-side score calculation

## 14. Important design decisions

- Backend is the trust boundary for documents, AI, authorization, timing, and scoring.
- Attempt presentation is persisted to preserve randomized question/option mapping.
- AI questions remain drafts; approval and publish are separate.
- Frontend routes are protected, while backend authorization is independently enforced.

## 15. Known limitations / incomplete features

- Live MongoDB Atlas and Gemini workflows could not be authenticated/tested in this environment; no credentials were available.
- Course editing/deletion/publish controls are not complete in the instructor course UI/API.
- Thumbnail upload/status update, `/api/attempts` alias routes, and complete attempt detail/history UI are incomplete.
- No automated integration test suite or seeded external-service test credentials.
- DOC support depends on legacy `word-extractor` and may vary by file.
- Scanned/image-only PDFs may produce insufficient text.
- Material download uses direct file download rather than an object-storage/CDN integration.
- Question palette, mark-for-review, and resumable in-progress UI are incomplete.
- Dashboard values are partly dependent on unfinished course/attempt integrations.
- Screenshots are not captured here because no configured running external/browser workflow was available.

## 16. Future improvements

- Complete course CRUD/status UI and APIs
- Object storage and signed material URLs
- Automated integration/E2E tests and CI
- Attempt resume/recovery and question palette
- Richer analytics, notifications, accessibility audit
- Content scanning and malware checks
- Production deployment configuration

## 17. Build and test commands

```powershell
cd frontend
npm install
npm run build
npm run lint

cd ../backend
npm install
npm start
```

Use a separate configured terminal for frontend and backend development servers.

## 18. Screenshots

See [screenshots/README.md](screenshots/README.md). Runtime screenshots should be captured after MongoDB, JWT, frontend, and backend are configured and running; this repository does not represent them as captured.
