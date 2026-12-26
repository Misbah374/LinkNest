# LinkNest — Architecture

## 1. Overview

LinkNest follows a client-server architecture.

The frontend handles user interaction, client-side validation, navigation, and API requests.

The backend handles authentication, business logic, request validation, database operations, analytics, URL redirection, and link health monitoring.

MongoDB is used as the primary database, with Mongoose providing object data modeling (ODM).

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
- Nodemailer

## 3. High-Level Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]

    FE -->|HTTP Requests| API[Express API]

    API --> AUTH[Authentication]
    API --> CAT[Category Management]
    API --> LINK[Link Management]
    API --> ANALYTICS[Personal Analytics]
    API --> HEALTH[Link Health Monitoring]

    AUTH --> DB[(MongoDB)]
    CAT --> DB
    LINK --> DB
    ANALYTICS --> DB
    HEALTH --> DB

    LINK --> REDIRECT[Short URL Redirection]
    REDIRECT -->|HTTP Redirect| U

    HEALTH --> SAFE[Safe HTTP Request Service]
    SAFE --> EXT[External Websites]
```

## 4. Frontend Architecture

The frontend is organized around pages and reusable routing logic.

### Main Components

| Component | Responsibility |
|---|---|
| Register | Handles user registration |
| Login | Handles user login |
| Dashboard | Manages links, categories, and analytics |
| ForgotPassword | Initiates password recovery |
| ResetPassword | Allows password reset using a token |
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

### Application Routes

| Route | Access |
|---|---|
| `/register` | Public |
| `/login` | Public |
| `/forgot-password` | Public |
| `/reset-password` | Public |
| `/dashboard` | Protected |

## 5. Backend Architecture

The backend follows a modular structure consisting of routes, controllers, middleware, models, services, validation schemas, and utility functions.

### Main Modules

| Module | Responsibility |
|---|---|
| Routes | Maps HTTP endpoints to controller functions |
| Controllers | Implements application logic and handles HTTP responses |
| Middleware | Performs JWT authentication and request processing |
| Models | Defines MongoDB document structures |
| Validations | Validates incoming request data using Zod |
| Services | Handles reusable business logic |
| Utils | Provides helper functions |
| Database Config | Establishes MongoDB connection |

### Important Services

- `linkHealthService.ts`: Handles link health checking and status classification.
- `safeHttpRequest.ts`: Performs safe HTTP requests with redirect handling.
- `validateURL.ts`: Validates URLs and helps prevent SSRF attacks.

### Request Processing Flow

1. Express receives an HTTP request.
2. CORS and JSON middleware process the request.
3. The request is forwarded to the corresponding route.
4. Protected routes execute authentication middleware.
5. The controller performs validation and business logic.
6. Services handle reusable operations when required.
7. Mongoose interacts with MongoDB when required.
8. The backend returns a response to the client.

## 6. Database Architecture

LinkNest uses four main collections:

- User
- Category
- Link
- Click

### Entity Relationships

```mermaid
erDiagram
    USER ||--o{ CATEGORY : owns
    USER ||--o{ LINK : creates
    USER ||--o{ CLICK : generates
    CATEGORY ||--o{ LINK : contains
    LINK ||--o{ CLICK : records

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
        string healthStatus
        number httpStatusCode
        Date lastCheckedAt
        Date createdAt
    }

    CLICK {
        ObjectId _id PK
        ObjectId linkId FK
        ObjectId userId FK
    }
```

Note: The diagram represents logical relationships. Actual fields and references are defined by the Mongoose schemas. These are application-level references, not relational database foreign-key constraints.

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
- `healthStatus`: Latest link health classification.
- `httpStatusCode`: Latest HTTP response status.
- `lastCheckedAt`: Timestamp of the last health check.
- `createdAt`: Link creation timestamp.

#### Click

Stores click tracking information.

- `_id`: Unique document identifier.
- `linkId`: Reference to the associated link.
- `userId`: Reference to the link owner.

The Click collection is used to track link activity and generate analytics.

### Relationship and Data Isolation

- One user can own multiple categories.
- One user can create multiple links.
- One user can have multiple click records.
- One category can contain multiple links.
- One link can have multiple click records.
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

### Forgot Password

1. User submits their email address.
2. Backend generates a cryptographically random reset token.
3. SHA-256 hash of the token is stored in MongoDB.
4. Reset token expires after 10 minutes.
5. Reset instructions are sent through Nodemailer.
6. A generic response is returned to avoid revealing whether an email is registered.

### Reset Password

1. User submits the reset token and new password.
2. Backend hashes the supplied token using SHA-256.
3. Backend verifies the token hash and expiration.
4. New password is hashed using bcrypt.
5. Password is updated and reset-token data is invalidated.

## 8. URL Shortening and Redirection

When a user creates a link:

1. The backend validates the request.
2. It verifies that the selected category belongs to the authenticated user.
3. A unique short code is generated.
4. The link is stored in MongoDB.

### Short URL Redirection

When someone visits a short URL:

1. The backend searches for the corresponding short code.
2. If found, the click count is incremented.
3. A click record is created for analytics.
4. The original URL is returned through an HTTP redirect.
5. If the short code does not exist, a 404 response is returned.

Link redirection does not require authentication.

## 9. Link Health Monitoring

LinkNest provides functionality to check whether saved destination URLs are accessible.

### Health Check Flow

1. User initiates a health check.
2. Backend validates the original URL.
3. Safe HTTP request service performs the request.
4. Redirects are followed with a maximum limit of 5.
5. HTTP response is evaluated.
6. Link health information is updated in MongoDB.

### URL Validation and SSRF Protection

Since the backend makes HTTP requests to user-provided URLs, it implements safeguards against Server-Side Request Forgery (SSRF).

These include:

- Allowing only HTTP and HTTPS protocols.
- Rejecting URLs containing credentials.
- Blocking localhost and private IP addresses.
- Validating DNS resolution and pinning the resolved address.
- Applying safe HTTP request handling.
- Limiting redirects to a maximum of 5.

Redirect destinations are also subject to URL safety checks.

### Health Classification

| HTTP Response | Health Status |
|---|---|
| 200 | Healthy |
| 403 / 429 | Healthy |
| 404 / 410 | Broken |
| 500-series | Unreachable |

The Link collection stores:

- `healthStatus`
- `httpStatusCode`
- `lastCheckedAt`

These fields allow users to view the latest health information for their saved links.

## 10. Personal Analytics

LinkNest provides users with an overview of their link activity.

### Analytics Features

- Total links and clicks.
- Recent click activity.
- Daily traffic trends.
- Weekly traffic trends.
- Monthly traffic trends.

Click tracking records are used to calculate traffic statistics and generate analytics.

Analytics queries are scoped to the authenticated user's data.

## 11. Important Implementation Notes

- Passwords are stored as bcrypt hashes, not plain text.
- JWT authentication protects category and link management routes.
- The frontend's ProtectedRoute checks token presence, while backend middleware verifies token validity.
- Password reset tokens are stored as SHA-256 hashes and expire after 10 minutes.
- Category deletion also deletes its associated links.
- Link redirection does not require authentication.
- Link health monitoring uses URL validation and SSRF-aware HTTP request handling.
- User-specific database queries enforce data isolation.
