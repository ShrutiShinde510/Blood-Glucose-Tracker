# Sweety - Blood Glucose Tracker

Sweety is a web application for diabetes patients to record up to 4 daily blood glucose readings and view daily, month-to-date, and previous-month reports.

## Features
- **Authentication:** Sign up and log in with `bcryptjs` password hashing and JWT authentication. Each user only sees their own readings.
- **Readings Management:** Add, view, edit, and delete glucose readings across 4 daily slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- **Validation:** Enforced on both client and server:
  - Required glucose value
  - Whole number between `40` and `600` mg/dl
  - Maximum 4 readings per day
  - Only 1 reading per slot per day
  - Date cannot be in the future
- **Reports:** View highest, lowest, average (rounded to 1 decimal), and count for:
  - **Daily** (selected date, including a list of each reading and its slot)
  - **Month-to-date** (1st of the month up to the selected date)
  - **Monthly** (the entire previous calendar month)

## Project Structure
- `database/` — PostgreSQL schema (`schema.sql`) and `docker-compose.yml`
- `server/` — Node.js + Express REST API, seed script, and unit tests
- `client/` — React + Vite frontend

## Prerequisites
- Node.js (v18+ recommended)
- Docker Desktop (or a local PostgreSQL 14+ instance)

## Setup & Installation

### 1. Environment Variables
Create a `server/.env` file with your local configuration:
```env
PORT=5000
DATABASE_URL=postgres://<username>:<password>@localhost:5432/sweety_db
JWT_SECRET=<your_jwt_secret>
```

### 2. Set Up the Database
Using Docker:
```bash
cd database
docker compose up -d
```
This starts PostgreSQL and initializes `database/schema.sql` on first run.

If you already have a local PostgreSQL server instead of Docker, create `sweety_db` and run:
```bash
psql -U postgres -d sweety_db -f database/schema.sql
```

### 3. Install Dependencies
Install backend packages:
```bash
cd server
npm install
```

Install frontend packages:
```bash
cd ../client
npm install
```

## Running the App

1. **Start the backend API** (runs on `http://localhost:5000`):
   ```bash
   cd server
   npm run dev
   ```

2. **Start the React frontend** (runs on `http://localhost:5173`):
   ```bash
   cd client
   npm run dev
   ```

## Running Tests
Run the backend unit tests (validation rules and report date range helpers):
```bash
cd server
npm test
```

## API Overview
- `GET /api/health` — API and database health check
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Log in and receive a JWT
- `GET /api/auth/me` — Get current logged-in user
- `GET /api/readings` — List user readings (optional `?date=YYYY-MM-DD`)
- `POST /api/readings` — Add a reading
- `PUT /api/readings/:id` — Update a reading
- `DELETE /api/readings/:id` — Delete a reading
- `GET /api/reports?date=YYYY-MM-DD` — Daily, month-to-date, and previous-month summaries
- `GET /api/doctor/patients` — List patients assigned to the logged-in doctor
- `GET /api/doctor/patients/:patientId/reports?date=YYYY-MM-DD` — View an assigned patient's reports
