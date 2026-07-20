# People Hub API

A REST API for a simple People Hub application where administrators can manage
departments and employees. Built with Node.js, Express.js, and MySQL.

## Tech Stack

- Node.js + Express.js
- MySQL (via `mysql2`)
- `dotenv` for configuration
- `json2csv` for CSV export (bonus)

## Folder Structure

```
people-hub/
├── app.js
├── package.json
├── .env
├── config/
│   └── db.js
├── routes/
│   ├── departmentRoutes.js
│   ├── employeeRoutes.js
│   └── dashboardRoutes.js
├── controllers/
│   ├── departmentController.js
│   ├── employeeController.js
│   └── dashboardController.js
├── models/
│   ├── departmentModel.js
│   └── employeeModel.js
├── middlewares/
│   └── errorHandler.js
├── sql/
│   └── schema.sql
└── People_Hub.postman_collection.json
```

## Setup Instructions

### 1. Prerequisites
- Node.js v16+
- MySQL Server running locally (or accessible remotely)

### 2. Install dependencies
```bash
cd people-hub
npm install
```

### 3. Create the database
Run the SQL script against your MySQL server:
```bash
mysql -u root -p < sql/schema.sql
```
This creates the `people_hub` database, the `departments` and `employees`
tables, and inserts a few seed rows so you can test immediately.

### 4. Configure environment variables
Edit `.env` with your MySQL credentials:
```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=people_hub
```

### 5. Run the server
```bash
npm start
```
or, for auto-reload during development:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

### 6. Import the Postman Collection
Import `People_Hub.postman_collection.json` into Postman. It includes a
`baseUrl` variable (default `http://localhost:3000`) and pre-filled requests
for every endpoint below.

---

## API Documentation

All responses follow the shape:
```json
{ "success": true, "data": ... }
```
or on error:
```json
{ "success": false, "message": "..." }
```

### Departments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/departments` | Create a department (rejects duplicate `departmentName`) |
| GET | `/departments` | List all departments |
| PUT | `/departments/:id` | Update a department |
| DELETE | `/departments/:id` | Delete a department (blocked if employees exist under it) |

**POST /departments**
```json
{ "departmentName": "Engineering" }
```

**PUT /departments/:id**
```json
{ "departmentName": "Engineering & R&D" }
```

### Employees

| Method | Endpoint | Description |
|---|---|---|
| POST | `/employees` | Add a new employee (with validations) |
| GET | `/employees` | List employees — pagination, search, department & status filters |
| GET | `/employees/:id` | Get employee details including department name |
| PUT | `/employees/:id` | Update an employee |
| DELETE | `/employees/:id` | Delete an employee |
| PATCH | `/employees/:id/status` | Activate / deactivate an employee |
| GET | `/employees/export` | **Bonus** — export employees as CSV (respects search/filter query params) |

**POST /employees**
```json
{
  "employeeCode": "EMP101",
  "fullName": "Rahul Kumar",
  "email": "rahul.kumar@example.com",
  "mobile": "9998887776",
  "departmentId": 1,
  "designation": "Backend Developer",
  "salary": 55000,
  "status": "Active"
}
```

Validations enforced:
- `employeeCode` must be unique
- `email` must be unique
- `fullName` is mandatory
- `departmentId` must reference an existing department
- `mobile` must contain digits only

**GET /employees** — query params (all optional):
- `page` (default 1)
- `limit` (default 10)
- `search` — matches against `fullName`, `email`, `employeeCode`
- `departmentId`
- `status` — `Active` or `Inactive`

Example:
```
GET /employees?page=1&limit=10&search=rahul&departmentId=1&status=Active
```
Response includes a `pagination` object: `{ page, limit, total, totalPages }`.

**PATCH /employees/:id/status**
```json
{ "status": "Inactive" }
```

**GET /employees/export**
Streams a `text/csv` file (`employees.csv`) and supports the same
`search` / `departmentId` / `status` filters as the list endpoint.

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Employee & department statistics |

Response:
```json
{
  "success": true,
  "data": {
    "totalEmployees": 10,
    "activeEmployees": 8,
    "inactiveEmployees": 2,
    "totalDepartments": 3,
    "avgSalary": 52000.00,
    "employeesPerDepartment": [
      { "departmentId": 1, "departmentName": "Engineering", "employeeCount": 4 }
    ]
  }
}
```

---

## Error Handling

Centralized in `middlewares/errorHandler.js`. Notable mappings:
- MySQL `ER_DUP_ENTRY` → `409 Conflict`
- MySQL `ER_NO_REFERENCED_ROW*` (invalid FK) → `400 Bad Request`
- MySQL `ER_ROW_IS_REFERENCED*` (blocked delete due to FK) → `409 Conflict`
- Unmatched routes → `404 Not Found`
- All other thrown errors default to `500 Internal Server Error`

Application-level validation errors (missing fields, bad mobile format, etc.)
are thrown as `AppError` with an explicit status code (mostly `400`/`404`/`409`)
from the controllers before hitting the database.
