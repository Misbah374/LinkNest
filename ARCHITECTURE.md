# LinkNest — Architecture

## 1. Overview

LinkNest follows a client-server architecture.

The frontend is responsible for user interaction, client-side validation, navigation, and sending API requests.

The backend handles authentication, business logic, request validation, database operations, and URL redirection.

MongoDB is used as the primary database, with Mongoose providing object data modeling.

## 2. Technology Stack

### Frontend
- React
- TypeScript
- React Router
- Axios
- HTML and CSS

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT
- bcrypt
- Zod

## 3. High-Level Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]

    FE -->|HTTP Requests| API[Express API]

    API --> AUTH[Authentication Controller]
    API --> CAT[Category Controller]
    API --> LINK[Link Controller]

    AUTH --> DB[(MongoDB)]
    CAT --> DB
    LINK --> DB

    LINK -->|Short Code Lookup| REDIRECT[URL Redirection]
    REDIRECT -->|HTTP Redirect| U
```

## 4. Frontend Architecture

The frontend is organized around pages and reusable routing logic.

### Main Components

| Component | Responsibility |
|---|---|
| Register | Handles user registration |
| Login | Handles user login |
| Dashboard | Manages categories and links |
| ProtectedRoute | Restricts access based on token presence |
| App | Defines application routes |
| API Instance | Configures Axios and authorization headers |

### Frontend Request Flow

1. The user interacts with a page.
2. The page performs client-side validation.
3. Axios sends the request to the backend.
4. The Axios request interceptor attaches the JWT from localStorage when available.
5. The frontend processes the API response and updates the UI.

### Route Protection

`ProtectedRoute` checks whether a token exists in localStorage.

- If the token is absent, the user is redirected to `/login`.
- If the token exists, the protected component is rendered.

Note: The frontend checks token presence only. Actual token verification is performed by the backend.

## 5. Backend Architecture

The backend follows a modular structure consisting of routes, controllers, middleware, models, and validation schemas.

### Main Modules

| Module | Responsibility |
|---|---|
| Routes | Maps HTTP endpoints to controller functions |
| Controllers | Implements application logic |
| Middleware | Performs JWT authentication |
| Models | Defines MongoDB document structures |
| Validations | Validates incoming request data |
| Database Config | Establishes MongoDB connection |

### Request Processing Flow

1. Express receives an HTTP request.
2. CORS and JSON middleware process the request.
3. The request is forwarded to the corresponding route.
4. Protected routes execute authentication middleware.
5. The controller performs validation and business logic.
6. Mongoose interacts with MongoDB when required.
7. The backend returns a response to the client.

## 6. Database Architecture

LinkNest uses three main collections:

- User
- Category
- Link

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ CATEGORY : owns
    USER ||--o{ LINK : creates
    CATEGORY ||--o{ LINK : contains

    USER {
        ObjectId _id PK
        string username
        string email
        string passwordHash
        Date createdAt
    }

    CATEGORY {
        ObjectId _id PK
        ObjectId userId FK
        string slug
        string displayName
        Date createdAt
    }

    LINK {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId categoryId FK
        string shortCode
        string name
        string originalURL
        number clickCount
        Date createdAt
    }
```

### Collection Details

#### User

Stores registered user information.

- `_id`: Unique document identifier.
- `username`: User's name.
- `email`: Unique email address.
- `passwordHash`: Hashed password.
- `createdAt`: Account creation timestamp.

#### Category

Stores categories created by users.

- `_id`: Unique document identifier.
- `userId`: Reference to the owning user.
- `slug`: URL-friendly category identifier.
- `displayName`: Category name.
- `createdAt`: Category creation timestamp.

A compound unique index is defined on `userId` and `slug`.

This allows different users to create categories with the same slug while preventing duplicate slugs for the same user.

#### Link

Stores links created by users.

- `_id`: Unique document identifier.
- `userId`: Reference to the owning user.
- `categoryId`: Reference to the associated category.
- `shortCode`: Unique short identifier.
- `name`: User-defined link name.
- `originalURL`: Original destination URL.
- `clickCount`: Number of recorded redirects.
- `createdAt`: Link creation timestamp.

### Relationship and Data Isolation

- One user can own multiple categories.
- One user can create multiple links.
- One category can contain multiple links.
- Each category and link stores its owning user's ID.

The backend uses the authenticated user's ID in database queries to restrict access to that user's data.

These relationships are implemented using MongoDB ObjectId references and application-level queries, not relational database foreign-key constraints.

## 7. Authentication Architecture

LinkNest uses JSON Web Tokens (JWT) for authentication.

### Registration

1. Validate registration data using Zod.
2. Check whether the email already exists.
3. Hash the password using bcrypt.
4. Create the user document.
5. Generate a JWT with the user's ID.
6. Return the token and user ID.

### Login

1. Validate login credentials.
2. Find the user using the email address.
3. Compare the supplied password with the stored hash.
4. Generate a JWT if credentials are valid.
5. Return the token.

### Protected Backend Requests

The authentication middleware:

1. Extracts the token from the Authorization header.
2. Verifies the token using the JWT secret.
3. Extracts the user ID from the decoded payload.
4. Attaches the user ID to the request.
5. Passes control to the next middleware or controller.

## 8. URL Shortening and Redirection

When a user creates a link:

1. The backend validates the request.
2. It verifies that the selected category belongs to the authenticated user.
3. A unique short code is generated.
4. The link is stored in MongoDB.

When someone visits the short URL:

1. The backend searches for the short code.
2. If found, its click count is incremented.
3. The original URL is returned through an HTTP redirect.
4. If the short code does not exist, a 404 response is returned.

## 9. Important Implementation Notes

- Passwords are stored as bcrypt hashes, not plain text.
- JWT authentication protects category and link management routes.
- Category deletion also deletes its associated links.
- Link redirection does not require authentication.
- The frontend's ProtectedRoute checks token presence, while backend middleware verifies token validity.
