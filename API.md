# Contact App API Documentation

A simple REST API for managing contacts with JWT-based authentication.

- Base URL: http://localhost:8000
- Version: 1.0.0
- Tech: Node.js, Express 5, MongoDB (Mongoose), JWT, bcrypt

## Getting Started

1) Install dependencies

```bash path=null start=null
npm install
```

2) Configure environment variables (create a .env file in the project root)

```bash path=null start=null
PORT=8000
CONNECTION_STRING=mongodb://localhost:27017/contacts_db
ACCESS_TOKEN_SECRET=replace_with_a_long_random_secret
```

3) Start the server

```bash path=null start=null
npm start
```

You should see: "Server running on 8000" and a successful MongoDB connection log.

## Authentication Overview

- Auth type: Bearer token (JWT)
- How to obtain: Call POST /api/users/login with valid credentials
- How to use: Include Authorization: Bearer <token> header in all protected endpoints
- Token expiry: 15 minutes

Middleware: validateToken checks the Authorization header, verifies the token using ACCESS_TOKEN_SECRET, and attaches decoded user info to req.user.

Header example:

```http path=null start=null
Authorization: Bearer <your_jwt_here>
Content-Type: application/json
```

## Users

### Register User
- Method: POST
- Path: /api/users/register
- Access: Public
- Body (JSON):

```json path=null start=null
{
  "username": "john",
  "email": "john@example.com",
  "password": "StrongPassw0rd!"
}
```

- Responses:
  - 201 Created

```json path=null start=null
{
  "_id": "<mongo_id>",
  "email": "john@example.com"
}
```

  - 400 If user exists or fields missing

Example curl:

```bash path=null start=null
curl -X POST http://localhost:8000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com","password":"StrongPassw0rd!"}'
```

### Login User (Get Access Token)
- Method: POST
- Path: /api/users/login
- Access: Public
- Body (JSON):

```json path=null start=null
{
  "email": "john@example.com",
  "password": "StrongPassw0rd!"
}
```

- Responses:
  - 200 OK

```json path=null start=null
{
  "accessToken": "<jwt_token>"
}
```

  - 401 Invalid credentials

Example curl:

```bash path=null start=null
curl -X POST http://localhost:8000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"StrongPassw0rd!"}'
```

### Get Current User
- Method: GET
- Path: /api/users/current
- Access: Private (Bearer token required)
- Headers:
  - Authorization: Bearer <jwt>

- Response 200:

```json path=null start=null
{
  "username": "john",
  "email": "john@example.com",
  "id": "<user_id>"
}
```

Example curl:

```bash path=null start=null
curl http://localhost:8000/api/users/current \
  -H "Authorization: Bearer <jwt_token>"
```

## Contacts

All contact endpoints require a valid Bearer token. The token identifies the user; each user can only access their own contacts.

Contact model fields:
- name: string (required)
- email: string (required)
- phone: string (required)

### List Contacts
- Method: GET
- Path: /api/contacts
- Access: Private
- Headers: Authorization: Bearer <jwt>

- Response 200:

```json path=null start=null
[
  {
    "_id": "<contact_id>",
    "user_id": "<user_id>",
    "name": "Alice",
    "email": "alice@example.com",
    "phone": "+1-555-0101",
    "createdAt": "2025-09-09T10:00:00.000Z",
    "updatedAt": "2025-09-09T10:05:00.000Z",
    "__v": 0
  }
]
```

Example curl:

```bash path=null start=null
curl http://localhost:8000/api/contacts \
  -H "Authorization: Bearer <jwt_token>"
```

### Create Contact
- Method: POST
- Path: /api/contacts
- Access: Private
- Headers: Authorization: Bearer <jwt>
- Body (JSON):

```json path=null start=null
{
  "name": "Alice",
  "email": "alice@example.com",
  "phone": "+1-555-0101"
}
```

- Response 201:

```json path=null start=null
{
  "_id": "<contact_id>",
  "user_id": "<user_id>",
  "name": "Alice",
  "email": "alice@example.com",
  "phone": "+1-555-0101",
  "createdAt": "2025-09-09T10:00:00.000Z",
  "updatedAt": "2025-09-09T10:00:00.000Z",
  "__v": 0
}
```

Example curl:

```bash path=null start=null
curl -X POST http://localhost:8000/api/contacts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt_token>" \
  -d '{"name":"Alice","email":"alice@example.com","phone":"+1-555-0101"}'
```

### Get Contact by ID
- Method: GET
- Path: /api/contacts/:id
- Access: Private (must own contact)
- Headers: Authorization: Bearer <jwt>

- Response 200:

```json path=null start=null
{
  "_id": "<contact_id>",
  "user_id": "<user_id>",
  "name": "Alice",
  "email": "alice@example.com",
  "phone": "+1-555-0101",
  "createdAt": "2025-09-09T10:00:00.000Z",
  "updatedAt": "2025-09-09T10:05:00.000Z",
  "__v": 0
}
```

Example curl:

```bash path=null start=null
curl http://localhost:8000/api/contacts/<contact_id> \
  -H "Authorization: Bearer <jwt_token>"
```

### Update Contact
- Method: PUT
- Path: /api/contacts/:id
- Access: Private (must own contact)
- Headers: Authorization: Bearer <jwt>
- Body (JSON): any subset of fields to update

```json path=null start=null
{
  "phone": "+1-555-2222"
}
```

- Response 200: Updated contact

Example curl:

```bash path=null start=null
curl -X PUT http://localhost:8000/api/contacts/<contact_id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt_token>" \
  -d '{"phone":"+1-555-2222"}'
```

### Delete Contact
- Method: DELETE
- Path: /api/contacts/:id
- Access: Private (must own contact)
- Headers: Authorization: Bearer <jwt>

- Response 200: Deleted contact document

Example curl:

```bash path=null start=null
curl -X DELETE http://localhost:8000/api/contacts/<contact_id> \
  -H "Authorization: Bearer <jwt_token>"
```

## Error Handling

Errors are normalized by middleware and returned with an appropriate HTTP status code and message.

Common statuses:
- 400 Validation failed (missing fields on create/update, etc.)
- 401 Unauthorized (missing/invalid token)
- 403 Forbidden (attempting to access or modify a contact you do not own)
- 404 Not found (resource does not exist)
- 500 Server error

Example error:

```json path=null start=null
{
  "title": "Unauthorized",
  "message": "User is not authorized",
  "stackTrace": "..."
}
```

Note: In production, you can choose to omit stackTrace.

## Security Notes

- Do not commit .env to source control.
- Use a strong ACCESS_TOKEN_SECRET and rotate it periodically.
- Consider HTTPS in production so Authorization headers are encrypted in transit.
- Set token expiry to your needs (currently 15m). You may add refresh tokens if required.

## Postman Collection (Optional)

You can import the following high-level endpoints into Postman:
- POST /api/users/register
- POST /api/users/login
- GET /api/users/current (Bearer)
- GET /api/contacts (Bearer)
- POST /api/contacts (Bearer)
- GET /api/contacts/:id (Bearer)
- PUT /api/contacts/:id (Bearer)
- DELETE /api/contacts/:id (Bearer)

Set an environment variable token and use it in Authorization: Bearer {{token}} after logging in.

## Notes from Implementation
- Token verification logic reads req.headers.authorization and expects it to start with "Bearer"; token is the second part when split by a space.
- After verification, decoded.user is assigned to req.user and used for scoping queries (e.g., Contact.find({ user_id: req.user.id })).
- Contact CRUD operations prevent cross-user access by comparing contact.user_id to req.user.id.

