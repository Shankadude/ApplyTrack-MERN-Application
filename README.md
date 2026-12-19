# ApplyTrack — Full-Stack Job & Internship Application Tracker

ApplyTrack is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application built to help students and job seekers organize, search, filter, and analyze their internship and full-time job applications in one centralized dashboard instead of error-prone spreadsheets.

---

## Features & Functionality

- **Full CRUD Management:** Create, view, edit, inline-update status, and delete job/internship applications with persistent MongoDB storage.
- **Live Pipeline Analytics:** Real-time summary cards (Total Applied, Online Assessment, Interviews, Offers, Rejected) powered by MongoDB's aggregation pipeline (`$group`).
- **Search, Filter & Sort:** Debounced, case-insensitive search across company and role names, status filtering, and newest/oldest date sorting.
- **CSV Import & Export:** Export the currently filtered view to an RFC-compliant CSV file, or bulk-import applications from an existing spreadsheet with row-level validation and skip reporting.
- **Dual-Layer Validation & Error Handling:** Client-side form checks paired with Mongoose schema validation (including URL format verification) and centralized Express error middleware (`CastError`, `ValidationError`, `404`).

---

## Technologies Used

- **Database:** MongoDB & Mongoose ODM
- **Backend:** Node.js (ES Modules), Express.js, CORS, dotenv
- **Frontend:** React.js (Functional Components & Hooks), Axios, CSS3
- **Testing & Tooling:** Native Node.js `fetch` & `node:assert/strict`, Vite, Nodemon, Git/GitHub, VS Code, CodeZero (Code0)

---

## Application Architecture

ApplyTrack uses a decoupled client-server architecture with an MVC-inspired backend (`Routes → Controllers → Models + Middleware`):

```text
ApplyTrack/
├── docs/
│   └── screenshots/
│       ├── dashboard.png
│       ├── form-validation.png
│       ├── csv-import-export.png
│       └── api-tests.png
├── server/
│   ├── config/db.js                         # MongoDB connection setup
│   ├── controllers/applicationController.js # Business logic, CRUD, aggregation & bulk import
│   ├── middleware/errorHandler.js           # Centralized 404, CastError & ValidationError handling
│   ├── models/Application.js                # Mongoose schema, enums, URL regex & compound index
│   ├── routes/applicationRoutes.js          # REST API route definitions
│   ├── testApi.js                           # Standalone automated API verification suite
│   ├── .env.example                         # Environment variable template
│   └── server.js                            # Express entry point
└── client/
    └── src/
        ├── components/
        │   ├── ApplicationForm.jsx          # Create & Edit form with validation
        │   └── StatsBar.jsx                 # Live pipeline analytics cards
        ├── services/api.js                  # Axios client & error-normalizing interceptor
        ├── App.jsx                          # State management, CSV parser/exporter & UI orchestration
        └── App.css                          # Clean responsive styling
```

### REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server health check |
| `GET` | `/api/applications` | Fetch applications (supports `?search=`, `?status=`, `?sort=`) |
| `GET` | `/api/applications/stats` | Aggregated application counts by status (`$group`) |
| `GET` | `/api/applications/:id` | Fetch a single application by MongoDB ObjectId |
| `POST` | `/api/applications` | Create a new application |
| `POST` | `/api/applications/import` | Bulk-import validated CSV rows with skipped-row reporting |
| `PUT` | `/api/applications/:id` | Update an existing application (with schema validation) |
| `DELETE` | `/api/applications/:id` | Delete an application by ID |

---

## Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ LTS recommended; tested on v24)
- MongoDB Atlas cluster or local MongoDB Community Server

### 1. Clone the Repository
```bash
git clone [https://github.com/Shankadude/ApplyTrack.git](https://github.com/Shankadude/ApplyTrack.git)
cd ApplyTrack
```

### 2. Configure & Install Backend
```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` with your MongoDB connection string:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/applytrack
CLIENT_URL=http://localhost:5173
```
> *Note: Replace `MONGO_URI` with your MongoDB Atlas URI if using Atlas. Set `CLIENT_URL=http://localhost:3000` if running the client with Create React App.*

### 3. Install Frontend
```bash
cd ../client
npm install
```

---

## Running the Application

Open two terminal windows from the project root:

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Automated API Tests
With the backend server running on port `5000`, run:
```bash
node server/testApi.js
```
This executes 7 end-to-end HTTP checks covering health, validation rejection (`400`), create (`201`), single-record read (`200`), status update (`200`), aggregation stats (`200`), and cleanup delete (`200`).

---

## Screenshots & Demonstration

### Dashboard & Live Pipeline Analytics
![Dashboard View](docs/screenshots/dashboard-1.png)
![Dashboard View](docs/screenshots/dashboard-2.png)

### Add / Edit Form & Validation
![Form Validation](docs/screenshots/form-validation-1.png)
![Form Validation](docs/screenshots/form-validation-2.png)

### Search Validation
![Search Validation](docs/screenshots/Search-validation.png)

### Bulk CSV Import & Export
![CSV Import and Export](docs/screenshots/csv-import-export-1.png)
![CSV Import and Export](docs/screenshots/csv-import-export-2.png)
![CSV Import and Export](docs/screenshots/csv-import-export-3.png)

### Automated API Verification Suite
![API Test Results](docs/screenshots/api-tests.png)


---

## Testing, Debugging & Known Limitations

### Workflows & Bugs Verified and Fixed
- **Regex Crash Prevention:** Searching terms containing regex metacharacters (such as `C++`) previously threw a `SyntaxError`. Fixed by introducing `escapeRegex()` in `applicationController.js`.
- **Update Validation Enforcement:** Mongoose skips validators on `findByIdAndUpdate` by default. Enabled `{ new: true, runValidators: true }` and whitelisted updatable fields.
- **Route Ordering & Error Consistency:** Registered static routes (`/stats`, `/import`) before parameterized routes (`/:id`) so Express does not cast static paths as MongoDB ObjectIds, and mapped `CastError` to `400 Bad Request` in `errorHandler.js`.
- **Frontend Hook & Sync Checks:** Verified `useRef` import for the hidden CSV file input and ensured inline status updates re-fetch both `/api/applications` and `/api/applications/stats` via `Promise.all` to prevent stale counts.
- **Local Environment Debugging:** Resolved ES module import path mismatches and `.env` loading issues during initial backend startup.

### Known Limitations
- **Single-User Scope (No Authentication):** The application currently runs as a single-user workspace without JWT/session authentication or per-user data isolation.
- **No Pagination:** `GET /api/applications` returns all matching records in one response. Scaling to thousands of applications would require offset (`skip`/`limit`) or cursor-based pagination.
- **No Automated Reminders:** Interview dates and follow-ups are stored in the `Notes` field rather than triggering scheduled email or calendar alerts.
- **Client-Side CSV Parsing Size:** CSV parsing happens in the browser, which is fast for hundreds of rows but would benefit from streaming uploads (`multer` + `csv-parser`) for very large files.

---

## AI Development Experience (Code0)

I integrated **CodeZero (Code0)** in VS Code as a context-aware engineering assistant for architecture tracing, API extension, feature development, and test generation. Rather than blindly accepting generated code, I reviewed every diff via `git diff`, tested edge cases manually in the browser and terminal, and corrected issues independently.

### Specific Development Activities Using Code0

#### 1. End-to-End Request Flow & Architecture Tracing
- **How Code0 Helped:** Used Code0 to trace the full lifecycle of an inline status change from `client/src/App.jsx` through `api.js`, `applicationRoutes.js`, `applicationController.js`, and `Application.js`, identifying potential stale-state risks on the dashboard analytics bar.
- **Independent Verification:** Opened Chrome DevTools' Network tab, changed an application's status from `Applied` to `Interview`, and confirmed `PUT /api/applications/:id` (`200`) immediately triggered fresh `GET /api/applications` and `GET /api/applications/stats` requests.
- **Outcome:** Confirmed live state synchronization between the table and `StatsBar` with zero stale counts.

#### 2. Extending the REST API (`GET /api/applications/:id`) & Error Consistency
- **How Code0 Helped:** Assisted in adding `getApplicationById` to `applicationController.js` and wiring `GET /:id` into `applicationRoutes.js` while preserving ES module syntax.
- **Independent Verification:** Audited `git diff` to verify `/stats` remained registered above `/:id`, tested `curl http://localhost:5000/api/applications/invalid-id` to confirm a `400` response instead of `500`, and standardized the `404` branch to throw through `errorHandler.js` so response keys matched `{ success: false, message }` across all endpoints.
- **Outcome:** Completed full RESTful CRUD coverage with uniform error responses.

#### 3. Adding CSV Export & Bulk CSV Import
- **How Code0 Helped:** Helped design the RFC-compliant CSV escaping (`escapeCsvCell`), custom quote-aware CSV parser (`parseCsvText`), and bulk import endpoint (`POST /api/applications/import`) without adding external dependencies.
- **Independent Verification:** Caught and fixed a missing `useRef` import in `App.jsx`, then tested importing a 10-row sample CSV containing commas inside notes, escaped double quotes (`""high throughput""`), blank URLs, and blank notes—followed by filtering by status and exporting back to CSV.
- **Outcome:** Delivered working round-trip CSV import/export with server-side row validation and skipped-row feedback.

#### 4. Automated API Verification Script (`server/testApi.js`)
- **How Code0 Helped:** Generated a zero-dependency Node.js API test script using native `fetch` and `node:assert/strict` covering all major endpoints and validation failure paths.
- **Independent Verification:** Executed `node server/testApi.js` against the live local backend and MongoDB instance, verified that invalid payloads returned `400`, confirmed all 7 assertions passed, and checked MongoDB to ensure the test record was cleanly deleted afterward.
- **Outcome:** Added a repeatable, single-command API regression check for the project.