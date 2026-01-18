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

## API Usage & Examples

### 1. Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Test User", "email": "test@example.com", "password": "password123", "business_name": "My Biz"}'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```
*Response will return a `token`. Copy it which starts with `ey...`*

### 3. Create Complaint (Live Demo)
*Requires Header: `Authorization: Bearer YOUR_TOKEN_HERE`*
```bash
curl -X POST http://localhost:3000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "complaint_type": "live_demo", 
    "details": {
      "preferred_date": "2024-12-25", 
      "preferred_time": "10:00 AM", 
      "business_name": "My Biz", 
      "contact_number": "1234567890"
    }
  }'
```

### 4. Create Complaint (Billing Issue)
```bash
curl -X POST http://localhost:3000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "complaint_type": "billing_issue", 
    "details": {
      "invoice_id": "INV-123", 
      "amount": 50, 
      "currency": "USD", 
      "issue_reason": "Charged twice"
    }
  }'
```

### 5. Update Status
```bash
curl -X PATCH http://localhost:3000/api/complaints/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"status": "in_progress"}'
```

### 6. Get Metrics
```bash
curl -X GET http://localhost:3000/api/complaints/1/metrics \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Database Structure
- **Users**: Stores user credentials, onboarding stage, and reminder tracking.
- **Complaints**: Stores complaint tickets with dynamic details (JSON) and status.

## Cron Job
- Runs every 5 minutes to check for users eligible for onboarding reminders based on their time in the current stage.
