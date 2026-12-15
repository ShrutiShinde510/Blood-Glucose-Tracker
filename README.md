# Sweety - Blood Glucose Tracker

A web app for tracking daily blood glucose readings and viewing daily and monthly reports.

## Project Structure
- `database/` - PostgreSQL schema and Docker setup
- `server/` - Node.js + Express API
- `client/` - React frontend (coming next)

## Setup

### 1. Environment Variables
Create a `server/.env` file with your local configuration:
```env
PORT=5000
DATABASE_URL=postgres://<username>:<password>@localhost:5432/sweety_db
JWT_SECRET=<your_jwt_secret>
```

### 2. Start PostgreSQL
Using Docker:
```bash
cd database
docker compose up -d
```
This automatically creates `sweety_db` and runs `database/schema.sql`.

If using a local PostgreSQL installation instead, create the database and run `database/schema.sql`:
```bash
psql -U postgres -d sweety_db -f database/schema.sql
```

### 3. Run the Server
```bash
cd server
npm install
npm run dev
```
Check `http://localhost:5000/api/health` to confirm the API and database connection.
