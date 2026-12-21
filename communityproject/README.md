# SkillBridge

**SkillBridge – Build Skills, Shape Your Future**

A responsive full-stack platform for Indian students to learn industry-ready skills, browse internship listings, take topic-specific quizzes, track progress and receive AI career guidance.

## Project structure

```text
communityproject/
├── frontend/
│   ├── index.html       # SPA shell and navigation
│   ├── styles.css       # Responsive UI, dark mode and components
│   └── app.js           # Routes, forms, filters, quizzes and chat
├── backend/
│   ├── server.js        # Express APIs, JWT auth, MySQL and AI proxy
│   ├── vercel.js        # Serverless Express entry point for Vercel
│   ├── package.json     # Backend dependencies and scripts
│   ├── schema.sql       # Complete MySQL database schema
│   ├── study_materials.sql # Study-material schema upgrade for existing databases
│   ├── student_features.sql # Student Hub schema upgrade for existing databases
│   ├── seed.sql         # Starter courses, project briefs and quiz
│   └── .env.example     # Configuration template
└── README.md
```

## Features

- Premium responsive home page with a professional student-learning illustration
- 130 clearly labeled example learning paths when the course API is unavailable; published courses load from the backend when configured
- Skill assessment, video learning, topic-specific quizzes and progress tracking
- Student Hub with career roadmaps, GitHub-linked project briefs, placement practice and daily coding challenges
- Searchable subject/semester PDF library, account-synced resume builder and moderated student project discussions
- Learning activity records synced to student accounts when signed in; anonymous practice stays on the current device
- Verified internship finder with AI-assisted profile recommendations, skill-gap course links, search filters and application tracking
- Internship recommendations are ranked only against current verified listings; without `AI_API_KEY`, the page clearly labels transparent profile-based matching instead
- Internship safety guidance, eligibility checks, saved/applied/interview/selected tracking and branch/skills/work-type filters
- Floating SkillBot interface with secure backend AI integration
- Student dashboard with enrolled courses, completed lessons, quiz scores and tracked learning activity
- Secure admin dashboard for courses, videos, quizzes, advertisements, internships and accounts
- Study-material APIs and student-facing searchable PDF library with admin upload and download statistics
- Administrator tools for publishing project briefs and moderating student community posts
- Local persistent PDF storage in development and Vercel Blob storage in production
- Dark/light mode and mobile navigation
- Student registration/login with bcrypt password hashes and signed JWT sessions
- Editable student profile, saved internships, application status tracking and per-course progress APIs
- Course, quiz, advertisement and internship administration endpoints
- Internship search filters and original application links
- Topic-specific video quiz with score, explanations and retake
- Secure AI API proxy (keys remain in backend environment)
- MySQL schema for users, courses, internships, applications, quizzes, progress, ads and contact messages
- No fake internship listings, certificates or achievements; opportunities appear only after verification
- Authentication fails closed when the backend is unavailable; the frontend no longer creates demo accounts

## Local setup

### 1. Install prerequisites

- Node.js 18 or newer
- MySQL 8 or newer

### 2. Create the database

```bash
mysql -u root -p < backend/schema.sql
mysql -u root -p < backend/seed.sql
```

For an existing SkillBridge database, apply the study-material upgrade if it has not already been applied, then apply the Student Hub upgrade:

```bash
mysql -u root -p < backend/study_materials.sql
mysql -u root -p < backend/student_features.sql
mysql -u root -p < backend/internship_recommendations.sql
```

The new `schema.sql` includes all upgrades for fresh installations. Apply `internship_recommendations.sql` only once to an existing database; it adds saved internship preferences, an optional official company logo URL, and migrates legacy application statuses to the tracker format. Do not run `student_features.sql` more than once; it adds a `resume_data` column and the Student Hub tables, and marks legacy seeded demonstration internship rows as unverified and pending review.

Create a dedicated MySQL user and grant access:

```sql
CREATE USER 'skillbridge'@'localhost' IDENTIFIED BY 'change-me';
GRANT ALL PRIVILEGES ON skillbridge.* TO 'skillbridge'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Set `DB_*`, a cryptographically random `JWT_SECRET` of at least 32 characters, and your AI provider values. The API refuses to start without a sufficiently long secret. `AI_API_KEY` is never sent to the frontend.
PDF uploads are limited to valid PDF files up to 4 MB. Local uploads are stored in `backend/uploads/`; keep that directory on persistent storage when deploying to a traditional Node host.

### 4. Install and run

```bash
npm install
npm start
```

Open `http://localhost:3000`. Express serves the frontend and API together.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register student |
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/api/auth/forgot` | Returns 503 until a real password-reset delivery service is configured |
| GET/PUT | `/api/profile` | Read/update authenticated profile |
| GET/PUT | `/api/resume` | Read/save the signed-in student's resume data |
| GET/POST | `/api/learning-activity` | Read/save personal learning activity and practice scores |
| GET | `/api/projects` | Browse published project briefs |
| POST/PUT/DELETE | `/api/projects` | Admin-only project brief management |
| GET | `/api/admin/projects` | Admin project inventory, including unpublished briefs |
| GET/POST | `/api/community` | Read approved posts / submit a post for review |
| GET/PATCH/DELETE | `/api/admin/community` | Admin community moderation |
| GET | `/api/study-materials` | Browse and search published study notes |
| POST/PUT/DELETE | `/api/study-materials` | Admin-only PDF upload, edit and delete |
| GET | `/api/study-materials/:id/file` | Preview a stored PDF or download with `?download=1` |
| GET/POST/DELETE | `/api/study-materials/saved` | Read/save/remove student favourites |
| GET | `/api/study-materials/recent` | Read authenticated student's recently viewed notes |
| GET | `/api/admin/study-materials` | Admin note management and download statistics |
| GET/POST | `/api/courses` | List/add courses |
| PUT/DELETE | `/api/courses/:id` | Manage course |
| GET | `/api/internships` | Search verified, approved, unexpired listings |
| POST | `/api/internships/recommendations` | Match a student profile against current verified listings; AI ranking requires configured provider credentials |
| GET/PUT | `/api/internship-profile` | Read/save the signed-in student's internship preferences |
| POST | `/api/internships` | Submit listing for admin approval |
| PATCH | `/api/internships/:id/approval` | Approve/reject listing |
| PUT/DELETE | `/api/internships/:id` | Edit/delete listing |
| GET/POST | `/api/applications` | Application history/create |
| PATCH | `/api/applications/:id/status` | Update a student's Applied, Interview, Selected or Not selected status |
| GET | `/api/internship-tracker` | Read the signed-in student's saved and applied internships |
| GET/POST/DELETE | `/api/saved` | Read/save/remove internships |
| GET | `/api/progress` | Read authenticated course progress |
| PUT | `/api/progress/:courseId` | Update progress for a published course |
| GET | `/api/quizzes/:id` | Load quiz |
| GET | `/api/admin/quizzes` | Admin quiz inventory |
| POST | `/api/quizzes/:id/attempt` | Submit attempt |
| PUT/DELETE | `/api/quizzes/:id` | Manage quiz |
| POST | `/api/contact` | Submit feedback |
| POST | `/api/assistant` | Secure AI proxy |
| GET | `/api/admin/analytics` | Admin analytics |
| GET | `/api/admin/students` | View student accounts |
| PATCH | `/api/admin/students/:id` | Manage student role |

Protected endpoints require `Authorization: Bearer <JWT>`. Admin endpoints require a user with `role='admin'`.

## Connecting real opportunities

No demonstration internship listings are seeded or shown. The API only returns current listings marked verified by an administrator. For production:

1. Configure the MySQL database and populate it through admin APIs or a verified import process. The frontend uses the API when available.
2. Independently confirm the organization, eligibility, deadline and original application URL before marking a listing verified and approving it.
3. Keep `application_url` as the original HTTPS application link.
4. When available, record the organization's official HTTPS logo URL; do not use invented or unrelated brand marks.
5. Remove expired listings; the API already excludes entries past their deadline.
6. Recheck `last_updated` and remove stale listings.

Never scrape or show fake opportunities. Government/organization APIs or official feeds should be used with their terms. Fabricated testimonials are not shown; add only quotes with permission and attribution.

## AI provider

The frontend sends chat messages to `/api/assistant`. The backend calls the configured OpenAI-compatible endpoint. Set:

```env
AI_API_KEY=...
AI_API_URL=https://api.openai.com/v1/chat/completions
AI_MODEL=gpt-4o-mini
```

The internship recommender uses the same server-side provider configuration to rank the actual verified listings in the database. It sends only the student's branch, year, skills, interests and preferences plus public listing details; it does not send account names, email addresses or tokens. When no AI key is configured, the page labels its deterministic profile matches as non-AI. The backend never exposes the key. Add provider-specific allowlisting and moderation for production.

## Deployment

### Render / Railway / similar Node host

1. Create a MySQL database and apply `schema.sql`/`seed.sql`.
2. Deploy the repository root or `backend/` as a Node service.
3. Set `NODE_ENV=production`, `PORT`, `DB_*`, `JWT_SECRET`, `AI_API_KEY`, `AI_API_URL`, `AI_MODEL`.
4. Set the start command to `npm start` from `backend/`.
5. Set `FRONTEND_ORIGIN` to the public origin.

The server serves `frontend/`, so no separate frontend build is required.

### Vercel

The included `vercel.json` deploys the frontend as static assets and routes API requests to the Express serverless entry point. Before deploying:

1. Use a remotely reachable MySQL database and apply `schema.sql` (or, for an existing installation, the outstanding `study_materials.sql`, `student_features.sql` and `internship_recommendations.sql` upgrades).
2. Create a Vercel Blob store for PDF files.
3. Configure `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, and `BLOB_READ_WRITE_TOKEN` in Vercel project environment variables. Configure `AI_API_KEY` and its provider settings if using the assistant.
4. Set a unique random `JWT_SECRET` of at least 32 characters. Never put secrets in frontend files.
5. Deploy from the repository root. Vercel uploads are capped at 4 MB to stay within the serverless request limit; PDFs are stored in Blob rather than the ephemeral function filesystem.

Vercel Blob files are publicly readable study notes; upload only material that is intended for students to access. Vercel functions and the external MySQL service must be available for login, library metadata, favourites, history and statistics.

## Security notes

- Passwords are bcrypt-hashed.
- JWT secrets must be unique and private.
- Admin access is enforced on server endpoints.
- The server will not use a predictable fallback JWT secret.
- Rate limiting and Helmet are enabled.
- The AI key is backend-only.
- Use HTTPS, database backups and secret rotation in production.
- Password reset delivery is not implemented; the endpoint returns an explicit unavailable response rather than claiming an email was sent.
