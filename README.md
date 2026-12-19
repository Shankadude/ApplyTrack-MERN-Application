# ApplyTrack — Full-Stack Job & Internship Application Tracker

ApplyTrack is a MERN stack web application designed to help students and job seekers organize, search, filter, and track internship and full-time job applications in one centralized dashboard instead of error-prone spreadsheets.

---

## Features & Functionality

- **Full CRUD Management:** Add, view, edit, inline-update status, and delete job applications.
- **Live Pipeline Analytics:** Real-time summary cards (Total, Online Assessment, Interviews, Offers, Rejected) powered by MongoDB's aggregation pipeline (`$group`).
- **Search, Filter & Sort:** Debounced case-insensitive search across company and role names, status filtering, and date sorting.
- **Dual-Layer Validation & Error Handling:** Client-side form checks paired with Mongoose schema validation (including URL format checks) and centralized Express error middleware (`CastError`, `ValidationError`, `404`).

---

## Technologies Used

- **Database:** MongoDB & Mongoose ODM
- **Backend:** Node.js, Express.js, CORS, dotenv
- **Frontend:** React.js, Axios, CSS3
- **Development Tools:** VS Code, Nodemon, Git/GitHub, CodeZero (Code0)

---

## Application Architecture

ApplyTrack follows a decoupled client-server architecture with an MVC-inspired backend (`Routes → Controllers → Models + Middleware`):

```text
ApplyTrack/
├── server/
│   ├── config/db.js                      # MongoDB connection
│   ├── controllers/applicationController.js  # Business logic & queries
│   ├── middleware/errorHandler.js        # Centralized error handling
│   ├── models/Application.js             # Mongoose schema & indexes
│   ├── routes/applicationRoutes.js       # REST API endpoints
│   ├── .env.example                      # Environment template
│   └── server.js                         # Express entry point
└── client/
    └── src/
        ├── components/
        │   ├── ApplicationForm.jsx       # Create / Edit form
        │   └── StatsBar.jsx              # Aggregated metrics bar
        ├── services/api.js               # Axios instance & interceptors
        ├── App.jsx                       # State & workflow orchestration
        └── App.css                       # Responsive styles

```

---

## REST API Endpointss

| Method | Endpoint | Description |
| :----  |  :----:  |    ----:    |
| GET    | /api/health,Server | health check |
| GET    | /api/applications |"Fetch applications (supports ?search=, ?status=, ?sort=)" |
| GET    | /api/applications/stats|Aggregated counts by application status|
| POST   | /api/applications|Create a new application |
| PUT    | /api/applications/:id|Update an existing application |
| DELETE | /api/applications/:id|Delete an application |



---

## Setup and Installation Instructions

- **Prerequisites:**
 Node.js (v18+LTS),
 MangoDB Atlas

1. Clone the Repository
Bash
git clone [https://github.com/](https://github.com/)<your-username>/ApplyTrack.git
cd ApplyTrack
2. Configure & Install Backend
Bash
cd server
npm install
cp .env.example .env
Edit server/.env with your MongoDB URI:

Code snippet
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/applytrack
CLIENT_URL=http://localhost:5173
(Set CLIENT_URL=http://localhost:3000 if running the client with Create React App.)

3. Install Frontend
Bash
cd ../client
npm install
Running the Application
Start both servers in separate terminals:

Terminal 1 — Backend:

Bash
cd server
npm run dev
Terminal 2 — Frontend:

Bash
cd client
npm run dev   # or `npm start` if using Create React App
Open http://localhost:5173 (or http://localhost:3000) in your browser.

Screenshots / Demonstration
(Add 2–3 screenshots saved in a docs/screenshots/ folder, or link a 1-minute Loom/screen recording here.)

![Dashboard View](docs/screenshots/dashboard.png)

![Add / Edit Form](docs/screenshots/form.png)

Testing, Debugging & Known Limitations
Workflows & API Cases Verified
CRUD Persistence: Created, edited, inline-updated status, and deleted entries; confirmed persistence across page refreshes in MongoDB.

Validation & Error Handling: Verified 400 Bad Request on missing required fields, malformed job URLs, and invalid MongoDB ObjectIds.

Bug Fixes:

Escaped regex metacharacters in search queries (escapeRegex) to prevent crashes when searching terms like C++.

Enabled runValidators: true on findByIdAndUpdate so updates enforce schema rules.

Resolved ESM module path and .env loading issues during local server startup.

Known Limitations
Single-User Scope: No authentication/authorization layer (JWT/sessions) is implemented yet.

No Pagination: GET /api/applications returns all matching records; large datasets (1,000+ entries) would require cursor or offset pagination.

No Scheduled Reminders: Interview dates and follow-ups are stored as text notes rather than automated notifications.

AI Development Experience (Code0)
I used CodeZero (Code0) inside VS Code as a context-aware development assistant across architecture review, feature development, debugging, and testing. Rather than accepting generated code blindly, I used Code0 to plan changes, inspect cross-file impacts, and then independently verified every endpoint and UI workflow locally.

Specific Development Activities Using Code0
[Activity 1 — e.g., End-to-End Request Flow & Architecture Review]

How Code0 Helped: Used Code0's codebase indexing / flow trace to map how status updates propagate from App.jsx through Axios to applicationController.js and MongoDB.

Independent Verification: Tested inline status changes in the browser and checked Network tab responses to confirm both /api/applications and /api/applications/stats stayed in sync.

Outcome: Confirmed zero stale-state issues on the analytics bar.

[Activity 2 — e.g., Backend Error Handling & Edge-Case Refactoring]

How Code0 Helped: Asked Code0 to audit applicationController.js and errorHandler.js for unhandled errors and validation bypasses.

Independent Verification: Sent malformed ObjectIds, invalid URLs, and special-character search queries (C++) via curl/Postman to verify 400 responses instead of 500 crashes.

Outcome: Hardened API responses with consistent JSON error structures.

[Activity 3 — e.g., Frontend Component Enhancement / Validation]

How Code0 Helped: (Describe the specific UI/component improvement you built with Code0, e.g., CSV export or inline validation.)

Independent Verification: (Describe how you tested it across valid/invalid inputs and screen sizes.)

Outcome: (Describe the final working behavior.)

[Activity 4 — e.g., API Testing & Debugging]

How Code0 Helped: (Describe the tests or debugging steps Code0 assisted with.)

Independent Verification: (Describe running the test suite or cURL checks locally and fixing any failing assertions.)

Outcome: (Describe the verified test results.)