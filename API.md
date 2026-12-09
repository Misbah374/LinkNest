# LinkNest — API Documentation

## 1. Overview

LinkNest exposes REST API endpoints for authentication, category management, link management, and URL redirection.

### Base URL

The backend runs on the port configured through the `PORT` environment variable.

Default port: `5000`

For local development:

```text
http://localhost:5000
```

## 2. Authentication

Protected endpoints require a valid JWT.

Include the token in the request header:

```http
Authorization: Bearer <token>
```

The frontend Axios interceptor automatically attaches the token from localStorage when available.

Authentication is not required for registration, login, health check, or short URL redirection.

## 3. Authentication Endpoints

### Register User

**POST** `/auth/register`

Creates a new user account.

Request body:

```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "password123"
}
```

Validation:
- Username must contain at least 3 characters.
- Email must be valid.
- Password must contain at least 6 characters according to backend validation.

Successful response — `201 Created`:

```json
{
  "message": "User registered successfully",
  "token": "<jwt-token>",
  "userId": "<user-id>"
}
```

The exact success message should be taken from the current controller implementation.

Possible errors:
- `400 Bad Request`: Invalid input or email already registered.
- `500 Internal Server Error`: Server error.

### Login User

**POST** `/auth/login`

Authenticates an existing user.

Request body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Successful response — `200 OK`:

```json
{
  "message": "Login successful",
  "token": "<jwt-token>"
}
```

Possible errors:
- `400 Bad Request`: Invalid input or credentials.
- `500 Internal Server Error`: Server error.

## 4. Category Endpoints

All category endpoints require authentication.

### Create Category

**POST** `/categories`

Creates a category for the authenticated user.

Request body:

```json
{
  "displayName": "Development"
}
```

Validation:
- `displayName` must not be empty.

The backend generates a slug from the display name.

Successful response — `201 Created`:

```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "_id": "<category-id>",
    "userId": "<user-id>",
    "slug": "development",
    "displayName": "Development"
  }
}
```

The response data represents the created category document.

### Get Categories

**GET** `/categories`

Returns categories belonging to the authenticated user.

Successful response — `200 OK`:

```json
{
  "success": true,
  "data": [
    {
      "_id": "<category-id>",
      "userId": "<user-id>",
      "slug": "development",
      "displayName": "Development"
    }
  ]
}
```

### Delete Category

**DELETE** `/categories/:id`

Deletes a category belonging to the authenticated user.

Example:

```http
DELETE /categories/65f123456789abcdef123456
```

Successful response — `200 OK`:

```json
{
  "success": true,
  "message": "Category deleted successfully",
  "id": "<category-id>"
}
```

Deleting a category also deletes all links associated with that category.

Possible errors:
- `401 Unauthorized`: Missing authentication.
- `404 Not Found`: Category not found or not owned by the user.
- `500 Internal Server Error`: Server error.

## 5. Link Endpoints

All link management endpoints require authentication.

### Create Link

**POST** `/links`

Creates a new shortened link inside a category.

Request body:

```json
{
  "categoryId": "<category-id>",
  "name": "React Documentation",
  "originalURL": "https://react.dev"
}
```

Validation:
- `categoryId` must not be empty.
- `name` must not be empty.
- `originalURL` must be a valid URL.

Successful response — `201 Created`:

```json
{
  "success": true,
  "message": "Link created successfully",
  "data": {
    "_id": "<link-id>",
    "userId": "<user-id>",
    "categoryId": "<category-id>",
    "name": "React Documentation",
    "originalURL": "https://react.dev",
    "shortCode": "<short-code>",
    "clickCount": 0
  }
}
```

The backend generates a unique short code.

### Get Links by Category

**GET** `/links/:categoryId`

Returns links belonging to the specified category and authenticated user.

Example:

```http
GET /links/65f123456789abcdef123456
```

Successful response — `200 OK`:

```json
{
  "success": true,
  "message": "Links fetched successfully",
  "data": [
    {
      "_id": "<link-id>",
      "userId": "<user-id>",
      "categoryId": "<category-id>",
      "name": "React Documentation",
      "originalURL": "https://react.dev",
      "shortCode": "<short-code>",
      "clickCount": 0
    }
  ]
}
```

### Delete Link

**DELETE** `/links/:id`

Deletes a link belonging to the authenticated user.

Example:

```http
DELETE /links/65f123456789abcdef123456
```

Successful response — `200 OK`:

```json
{
  "success": true,
  "message": "Link deleted successfully"
}
```

Possible errors:
- `401 Unauthorized`: Missing authentication.
- `404 Not Found`: Link not found or not owned by the user.
- `500 Internal Server Error`: Server error.

## 6. URL Redirection

### Redirect to Original URL

**GET** `/:shortcode`

Redirects the visitor to the original URL associated with the supplied short code.

Example:

```http
GET /abc123
```

Behaviour:
1. Searches for the corresponding short code.
2. Increments the link's click count.
3. Redirects the visitor to the original URL.

Successful response:
- HTTP redirect to the original URL.

Possible errors:
- `404 Not Found`: Short code does not exist.
- `500 Internal Server Error`: Server error.

Authentication is not required.

## 7. Health Endpoint

### Check API Status

**GET** `/`

Returns a basic status message.

Successful response — `200 OK`:

```text
LinkNest API running
```

## 8. Authentication and Error Summary

| Endpoint | Authentication |
|---|---|
| POST `/auth/register` | Not required |
| POST `/auth/login` | Not required |
| POST `/categories` | Required |
| GET `/categories` | Required |
| DELETE `/categories/:id` | Required |
| POST `/links` | Required |
| GET `/links/:categoryId` | Required |
| DELETE `/links/:id` | Required |
| GET `/:shortcode` | Not required |
| GET `/` | Not required |

Note: Error response structures may vary between controllers. Refer to the implementation for exact response fields.
