# User API

A simple RESTful CRUD API for managing user data, built with **Node.js**, **Express**, and **SQLite** (`better-sqlite3`).

## Requirements

- Node.js 18+
- npm

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the server (production)
npm start

# 3. Or start with live-reload (development)
npm run dev
```

The server starts at `[localhost](http://localhost:3000)`.  
The SQLite database is created automatically at `data/users.db` on first run.

## API Endpoints

| Method   | Endpoint          | Description              |
|----------|-------------------|--------------------------|
| `GET`    | `/api/users`      | List all users           |
| `GET`    | `/api/users/:id`  | Get a single user        |
| `POST`   | `/api/users`      | Create a new user        |
| `PUT`    | `/api/users/:id`  | Replace a user (full)    |
| `PATCH`  | `/api/users/:id`  | Update a user (partial)  |
| `DELETE` | `/api/users/:id`  | Delete a user            |

### Query Parameters (GET /api/users)

| Param    | Type   | Default | Description                      |
|----------|--------|---------|----------------------------------|
| `page`   | number | `1`     | Page number                      |
| `limit`  | number | `20`    | Results per page                 |
| `search` | string | —       | Search by name or email          |

## Request Body

```json
{
  "name":  "Jane Doe",        // required (string)
  "email": "jane@example.com",// required (valid email)
  "age":   28                 // optional (integer, 0–150)
}
```

## Example Requests

```bash
# Create a user
curl -X POST [localhost](http://localhost:3000/api/users) \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","age":28}'

# List users (with pagination)
curl "[localhost](http://localhost:3000/api/users?page=1&limit=10)"

# Search users
curl "[localhost](http://localhost:3000/api/users?search=jane)"

# Get one user
curl [localhost](http://localhost:3000/api/users/1)

# Partial update
curl -X PATCH [localhost](http://localhost:3000/api/users/1) \
  -H "Content-Type: application/json" \
  -d '{"age":29}'

# Delete a user
curl -X DELETE [localhost](http://localhost:3000/api/users/1)
```

## Project Structure

```
user-api/
├── data/               # SQLite database (auto-created, git-ignored)
├── src/
│   ├── db.js           # Database connection and schema setup
│   ├── routes/
│   │   └── users.js    # All user CRUD route handlers
│   └── server.js       # Express app and server entry point
├── .gitignore
├── package.json
└── README.md
```

## Environment Variables

| Variable | Default | Description   |
|----------|---------|---------------|
| `PORT`   | `3000`  | Server port   |
