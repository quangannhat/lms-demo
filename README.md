# Tutor Center

Fullstack tutor center management app — Next.js 16, Drizzle ORM, SQLite, Tailwind CSS.

---

## Building & Running with Docker

### 1. Build the image

```bash
docker build -t tutor-center .
```

### 2. Run the container

```bash
docker run -p 3000:3000 -v tutor-data:/app/data tutor-center
```

- App is available at `http://localhost:3000`
- SQLite database is stored at `/app/data/local.db` inside the container
- `-v tutor-data:/app/data` mounts a named volume so data persists across restarts

### 3. Seed the database (first run)

```bash
docker exec <container_id> npx tsx src/db/seed.ts
```

### Running locally (without Docker)

```bash
npm install

# .env.local
DATABASE_URL=local.db

npm run db:push     # sync schema
npm run db:seed     # load sample data
npm run dev         # start dev server
```

---

## Database Schema

```
┌─────────────┐         ┌──────────────────────┐
│   parents   │         │   class_registrations │
│─────────────│         │──────────────────────│
│ id (PK)     │    ┌────│ class_id (FK)         │
│ name        │    │    │ student_id (FK)        │
│ phone       │    │    └──────────────────────┘
│ email       │    │
└──────┬──────┘    │    ┌──────────────┐
       │           │    │   classes    │
       │ 1:N       └────│──────────────│
       │                │ id (PK)      │
┌──────▼──────┐         │ name         │
│   students  │         │ subject      │
│─────────────│         │ day_of_week  │
│ id (PK)     │─────────│ time_slot    │
│ name        │         │ teacher_name │
│ dob         │         │ max_students │
│ gender      │         └──────────────┘
│ current_    │
│   grade     │         ┌───────────────────┐
│ parent_id   │         │   subscriptions   │
└──────┬──────┘         │───────────────────│
       │                │ id (PK)           │
       └────────────────│ student_id (FK)   │
                        │ package_name      │
                        │ start_date        │
                        │ end_date          │
                        │ total_sessions    │
                        │ used_sessions     │
                        └───────────────────┘
```

| Table | Description |
|---|---|
| `parents` | Parent/guardian contact info |
| `students` | Student profiles linked to a parent |
| `classes` | Class schedule — subject, day, time slot, teacher, capacity |
| `class_registrations` | Junction table linking students ↔ classes |
| `subscriptions` | Session packages per student with usage tracking |

---

## API Endpoints & Example Queries

Base URL: `http://localhost:3000`

### Parents

**List all parents**
```bash
curl http://localhost:3000/api/parents
```

**Create a parent**
```bash
curl -X POST http://localhost:3000/api/parents \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice Johnson", "email": "alice@example.com", "phone": "555-1001"}'
```

**Get a parent by ID**
```bash
curl http://localhost:3000/api/parents/1
```

**Update a parent**
```bash
curl -X PATCH http://localhost:3000/api/parents/1 \
  -H "Content-Type: application/json" \
  -d '{"phone": "555-9999"}'
```

**Delete a parent**
```bash
curl -X DELETE http://localhost:3000/api/parents/1
```

---

### Students

**List all students**
```bash
curl http://localhost:3000/api/students
```

**Create a student**
```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name": "Emma Johnson", "dob": "2015-03-12", "gender": "Female", "currentGrade": "3rd", "parentId": 1}'
```

**Update a student**
```bash
curl -X PATCH http://localhost:3000/api/students/1 \
  -H "Content-Type: application/json" \
  -d '{"currentGrade": "4th"}'
```

---

### Classes

**List all classes**
```bash
curl http://localhost:3000/api/classes
```

**Create a class**
```bash
curl -X POST http://localhost:3000/api/classes \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Math Fundamentals",
    "subject": "Mathematics",
    "dayOfWeek": "Monday",
    "timeSlot": "09:00-10:00",
    "teacherName": "Mr. Davis",
    "maxStudents": 10
  }'
```

**Register a student to a class**
```bash
curl -X POST http://localhost:3000/api/classes/1/register \
  -H "Content-Type: application/json" \
  -d '{"studentId": 1}'
```

Registration validates:
- `409` — class is full (`enrolled >= max_students`)
- `409` — student already registered in this class
- `409` — schedule conflict (overlapping `time_slot` on same `day_of_week`)
- `403` — no active subscription or sessions exhausted

**Unregister a student**
```bash
curl -X DELETE http://localhost:3000/api/registrations/1
```

---

### Subscriptions

**List all subscriptions**
```bash
curl http://localhost:3000/api/subscriptions
```

**Create a subscription**
```bash
curl -X POST http://localhost:3000/api/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": 1,
    "packageName": "Monthly Basic",
    "startDate": "2026-03-01",
    "endDate": "2026-03-31",
    "totalSessions": 8,
    "usedSessions": 0
  }'
```

**Mark a session as used**
```bash
curl -X POST http://localhost:3000/api/subscriptions/1/use
```

**Update a subscription**
```bash
curl -X PATCH http://localhost:3000/api/subscriptions/1 \
  -H "Content-Type: application/json" \
  -d '{"endDate": "2026-04-30", "totalSessions": 16}'
```
