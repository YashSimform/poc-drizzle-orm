# NestJS Drizzle ORM POC - Authentication & Contacts

This is a Proof of Concept demonstrating authentication and contacts management using NestJS and Drizzle ORM.

## Features

- **User Authentication**: Register and login with JWT tokens
- **Contacts Management**: Users can create and view their own contacts
- **Security**: JWT-based authentication with password hashing
- **Database**: PostgreSQL with Drizzle ORM

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL=postgresql://user:password@localhost:5432/dbname
   JWT_SECRET=your-secret-key-change-in-production
   PORT=3000
   ```

3. **Run database migrations:**
   ```bash
   npm run db:push
   ```
   Or use migrations:
   ```bash
   npm run db:migrate
   ```

4. **Start the application:**
   ```bash
   npm run start:dev
   ```

## API Endpoints

### Authentication

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com"
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com"
  }
}
```

### Contacts (Protected - Requires JWT Token)

#### Create Contact
```http
POST /contacts
Authorization: Bearer <your-jwt-token>
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

#### Get All Contacts (Own contacts only)
```http
GET /contacts
Authorization: Bearer <your-jwt-token>
```

**Response:**
```json
[
  {
    "id": 1,
    "userId": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

#### Get Contact by ID
```http
GET /contacts/:id
Authorization: Bearer <your-jwt-token>
```

**Response:**
```json
{
  "id": 1,
  "userId": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Project Structure

```
src/
├── auth/                    # Authentication module
│   ├── auth.controller.ts  # Register & login endpoints
│   ├── auth.service.ts     # Auth business logic
│   ├── auth.module.ts      # Auth module definition
│   ├── jwt.strategy.ts     # JWT passport strategy
│   ├── jwt-auth.guard.ts   # JWT authentication guard
│   └── decorators/
│       └── current-user.decorator.ts
├── contacts/               # Contacts module
│   ├── contacts.controller.ts
│   ├── contacts.service.ts
│   ├── contacts.module.ts
│   └── schema.ts           # Contacts database schema
├── users/                  # Users module
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── schema.ts           # Users database schema
└── database/               # Database configuration
    ├── database.module.ts
    └── database.connection.ts
```

## Security Features

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Protected routes using JWT guards
- Users can only access their own contacts
- Foreign key constraints with cascade delete

## Database Schema

### Users Table
- `id` (serial, primary key)
- `email` (text, unique, not null)
- `password` (text, not null)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

### Contacts Table
- `id` (serial, primary key)
- `userId` (integer, foreign key to users.id)
- `name` (text, not null)
- `email` (text, optional)
- `phone` (text, optional)
- `createdAt` (timestamp)
- `updatedAt` (timestamp)

## Testing the API

You can use tools like Postman, curl, or any HTTP client to test the endpoints.

Example with curl:

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Create Contact (replace TOKEN with actual JWT token)
curl -X POST http://localhost:3000/contacts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"+1234567890"}'

# Get Contacts (replace TOKEN with actual JWT token)
curl -X GET http://localhost:3000/contacts \
  -H "Authorization: Bearer TOKEN"
```
