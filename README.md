# ZocialOne Backend Assessment

Backend system for ZocialOne supporting user authentication, complaint handling, and onboarding reminders.

## Tech Stack
- Node.js & Express
- TypeScript
- PostgreSQL & Sequelize
- Cron (node-cron)

## Setup Steps

1. **Clone the repository**
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Database Setup**
   - Ensure PostgreSQL is running.
   - Create a database (e.g., `zocialone`).
   - Configure `.env` with your `DATABASE_URL`.

4. **Environment Variables**
   - Copy `.env.example` to `.env` and fill in the details.
   ```
   PORT=3000
   DATABASE_URL=postgres://user:password@localhost:5432/zocialone
   JWT_SECRET=secret
   ```

5. **Run the server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## API Endpoints

### Auth
- `POST /auth/register`: Register a new user.
- `POST /auth/login`: Login.
- `GET /auth/user/details`: Get profile and metrics.
- `PATCH /auth/user/stage`: Update onboarding stage (for testing).

### Complaints
- `POST /api/complaints`: Create a complaint.
- `PATCH /api/complaints/:id/status`: Update status (includes notification logic).
- `GET /api/complaints/:id/metrics`: Get time metrics.

## Database Structure
- **Users**: Stores user credentials, onboarding stage, and reminder tracking.
- **Complaints**: Stores complaint tickets with dynamic details (JSON) and status.

## Cron Job
- Runs every 5 minutes to check for users eligible for onboarding reminders based on their time in the current stage.
