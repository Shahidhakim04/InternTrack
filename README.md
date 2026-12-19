# InternTrack

InternTrack is a full-stack internship application tracker. It gives students and other internship seekers one place to organize opportunities, monitor application progress, and keep important role details close at hand.

## Project Overview

An internship search can involve many companies, deadlines, interviews, and follow-ups. Keeping those details in scattered notes or spreadsheets makes it harder to see what needs attention. InternTrack brings application records and their current status together in a personal dashboard.

The application is intended for students, recent graduates, and anyone managing an internship search. Each account sees only its own application data.

## Features and Functionality

- Register an account and sign in or out.
- Authenticate with JWT sessions in an HttpOnly cookie. Passwords are hashed with `bcryptjs`; the cookie is configured as secure in production.
- View a dashboard with total applications, counts by status, upcoming interview count, and recent applications.
- Add, view, edit, and delete internship application records.
- Record company, role, location, application date, job type, status, interview date, job posting URL, and notes.
- Search applications by company, role, or location; filter by status; and sort by newest, oldest, or company name.
- View the signed-in user's name and email on the profile page. Profile editing is not currently available.
- Protect dashboard, applications, application editor, and profile routes behind authentication.
- Scope application reads and changes to the authenticated user on the server.

## Technologies Used

**Frontend:** React 19, React Router, Axios, Tailwind CSS, Lucide React, and Vite.

**Backend:** Node.js, Express 5, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, and dotenv.

**Database:** MongoDB, accessed through Mongoose.

**Development tools:** npm, Vite, ESLint, Nodemon, and Node.js's built-in test runner (`node:test`).

## Application Architecture

The React single-page application uses Axios to send credentialed HTTP requests to the Express API. Express routes authenticate protected requests using the JWT session cookie, and controllers use Mongoose models to read and write MongoDB documents. The API returns JSON for the frontend to display.

```mermaid
flowchart LR
    U[User's browser] --> R[React application]
    R --> A[Axios API client]
    A -->|Credentialed HTTP / JSON| E[Express API on Node.js]
    E -->|JWT cookie validation| M[Authentication middleware]
    M --> C[API routes and controllers]
    C -->|Mongoose queries| D[(MongoDB)]
    D -->|Documents| C
    C -->|JSON response| A
    A --> R
```

## Project Structure

```text
InternTrack/
├── README.md                  # Project overview, architecture, and setup guide
├── client/
│   ├── public/                 # Static frontend assets
│   ├── README.md               # Existing client run instructions and API documentation
│   └── src/
│       ├── components/         # Shared interface components and forms
│       ├── context/            # Authentication context and hooks
│       ├── layouts/            # Authenticated dashboard layout
│       ├── pages/              # Login, registration, dashboard, applications, editor, profile
│       └── services/           # Axios API client
├── server/
│   ├── config/                 # MongoDB connection
│   ├── controllers/            # Authentication and application request handlers
│   ├── middleware/             # JWT authentication middleware
│   ├── models/                 # Mongoose User and Application models
│   ├── routes/                 # Authentication and application API routes
│   └── test/                   # Backend tests
└── screenshots/
    └── README.md               # Screenshot capture checklist and status
```

## Installation and Setup

### Prerequisites

- Git
- Node.js and npm
- A MongoDB instance, either local or hosted

### 1. Clone the repository

```powershell
git clone https://github.com/Shahidhakim04/InternTrack.git
Set-Location InternTrack
```

### 2. Install backend dependencies

From the repository root:

```powershell
npm --prefix .\server install
```

### 3. Install frontend dependencies

```powershell
npm --prefix .\client install
```

### 4. Configure server environment variables

Create a server environment file from the example:

```powershell
Copy-Item .\server\.env.example .\server\.env
```

Set these values in `server/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port; defaults to `5000`. |
| `CLIENT_URL` | Frontend origin allowed by CORS; defaults to `http://localhost:5173`. |
| `MONGO_URI` | MongoDB connection string. The example uses a local `interntrack` database. |
| `JWT_SECRET` | A long, random secret used to sign and verify session tokens. |

Use your own local or hosted MongoDB connection string and a newly generated secret. Do not commit `.env` files or share real credentials.

### 5. Configure client environment variables

Create the client environment file:

```powershell
Copy-Item .\client\.env.example .\client\.env.local
```

`client/.env.example` defines `VITE_API_URL`, which points to the API base URL. Its local default is `http://localhost:5000/api`; change it only if your API uses a different address.

### 6. Connect MongoDB

Start your local MongoDB service or make sure your hosted MongoDB instance is reachable, then set `MONGO_URI` in `server/.env`. Keep any database username, password, and connection string private.

### 7. Start the backend

Open a terminal at the repository root and run:

```powershell
npm --prefix .\server run dev
```

The API uses port `5000` by default.

### 8. Start the frontend

In a second terminal at the repository root, run:

```powershell
npm --prefix .\client run dev
```

### 9. Open the application

Open the local address printed by Vite, normally <http://localhost:5173>, in your browser. Register an account to begin using the tracker.

## How to Run

With the required environment files and MongoDB ready, start the services in two terminals from the repository root:

```powershell
npm --prefix .\server run dev
```

```powershell
npm --prefix .\client run dev
```

The server's `start` script runs `node server.js`; its `dev` script runs `nodemon server.js`. The frontend's `dev` script runs Vite. The production frontend build and checks are available as:

```powershell
npm --prefix .\client run build
npm --prefix .\client run lint
npm --prefix .\server test
```

## Screenshots / Demonstration

The following screenshots show the main features and user interface of InternTrack.

### 1. Login Page
![Login Page](screenshots/login.png)

### 2. Registration Page
![Registration Page](screenshots/Registraion.png)

### 3. Dashboard
![Dashboard](screenshots/Dashboard.png)

### 4. Applications Page
![Applications Page](screenshots/Application.png)

### 5. Add / Edit Application
![Application Form](screenshots/add_edit_application.png)

### 6. Profile Page
![Profile Page](screenshots/Profile.png)

## AI-Assisted Development Experience with Code0

Code0 was used as an AI development assistant during the project. It supported work on:

1. Inspecting the repository and understanding the existing React frontend and Express backend.
2. Creating the User and Application models, authentication middleware, controllers, and API routes.
3. Implementing registration, login, logout, and current-user authentication using JWT and HttpOnly cookies.
4. Integrating React components and pages with backend APIs, including protected routes and application CRUD.
5. Testing backend functionality, resolving integration issues, and verifying frontend linting and production builds.

The developer reviewed the project architecture and requirements and made the final decisions. Code0 assisted with development; it did not replace that review or decision-making.

## Future Improvements

These are possible future enhancements, not existing features:

- Allow users to edit their profile and change their password.
- Add reminders and calendar integration for interviews and follow-ups.
- Provide data export and additional dashboard reporting.
- Add end-to-end tests for complete browser-based user journeys.
- Deploy the client and API and document a production hosting setup.

## Existing Client Documentation

The client also has its own [`client/README.md`](client/README.md), which contains local run instructions, API details, and check information.
