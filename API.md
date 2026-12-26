

# LinkNest — API Documentation

## 1. Overview

LinkNest provides REST APIs for authentication, category management, link management, URL redirection, link health monitoring, and personal analytics.

### Base URL

```text
http://localhost:5000
```

The backend port is configurable through the `PORT` environment variable.

### Authentication

Protected endpoints require a valid JWT.

Include the token in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

The token is generated during registration and login and expires after 7 days.

---

## 2. Authentication APIs

Base path: `/auth`

### 2.1 Register User

**POST** `/auth/register`

Creates a new user account.

Request body:

```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "yourPassword"
}
```

Success response — `201 Created`:

```json
{
  "message": "User registered successfully",
  "token": "<JWT_TOKEN>",
  "userId": "<USER_ID>"
}
```

Possible errors:
- `400 Bad Request` — Validation failed.
- `400 Bad Request` — Email already registered.
- `400 Bad Request` — Username already taken.
- `500 Internal Server Error` — Server error.

### 2.2 Login User

**POST** `/auth/login`

Authenticates an existing user.

Request body:

```json
{
  "email": "john@example.com",
  "password": "yourPassword"
}
```

Success response — `200 OK`:

```json
{
  "message": "Login successful",
  "token": "<JWT_TOKEN>",
  "user": {
    "username": "john",
    "email": "john@example.com"
  }
}
```

Possible errors:
- `400 Bad Request` — Validation failed.
- `400 Bad Request` — Invalid credentials.
- `500 Internal Server Error` — Server error.

### 2.3 Forgot Password

**POST** `/auth/forgot-password`

Requests a password reset link through email.

Request body:

```json
{
  "email": "john@example.com"
}
```

Success response — `200 OK`:

```json
{
  "message": "If the account exists, a password reset link will be sent."
}
```

Possible errors:
- `500 Internal Server Error` — Server error.

The API returns a generic response even when the email is not registered, preventing account enumeration.

Reset tokens are securely generated, stored as SHA-256 hashes, and expire after 10 minutes.

### 2.4 Reset Password

**POST** `/auth/reset-password`

Resets the user's password using a valid reset token.

Request body:

```json
{
  "token": "<RESET_TOKEN>",
  "newPassword": "newPassword"
}
```

Success response — `200 OK`:

```json
{
  "message": "Password reset successfully"
}
```

Possible errors:
- `400 Bad Request` — Validation failed.
- `400 Bad Request` — Invalid or expired reset link.
- `500 Internal Server Error` — Server error.

The reset token is cleared after successful password reset, making it single-use.

### 2.5 Test Email

**POST** `/auth/test-email`

Sends a test email to the configured email account.

No request body required.

Success response — `200 OK`:

```json
{
  "message": "Test email sent successfully"
}
```

Possible errors:
- `500 Internal Server Error` — Failed to send test email.

This endpoint is intended for email configuration testing.

---

## 3. Category APIs

Base path: `/categories`

All category endpoints require authentication.

### 3.1 Create Category

**POST** `/categories`

Creates a category for the authenticated user.

Request body:

```json
{
  "displayName": "Development"
}
```

Success response — `201 Created`:

```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "_id": "<CATEGORY_ID>",
    "userId": "<USER_ID>",
    "slug": "development",
    "displayName": "Development"
  }
}
```

The returned category object may contain additional database-managed fields.

Possible errors:
- `400 Bad Request` — Validation failed.
- `400 Bad Request` — Category already exists.
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Server error.

### 3.2 Get Categories

**GET** `/categories`

Retrieves all categories belonging to the authenticated user.

Success response — `200 OK`:

```json
{
  "success": true,
  "message": "Categories fetched successfully",
  "data": []
}
```

The `data` array contains the user's category documents.

Possible errors:
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Server error.

### 3.3 Delete Category

**DELETE** `/categories/:id`

Deletes a category and its associated links.

Example:

```http
DELETE /categories/65abc123
```

Success response — `200 OK`:

```json
{
  "message": "Category deleted successfully",
  "id": "<CATEGORY_ID>"
}
```

Possible errors:
- `400 Bad Request` — Category ID is required.
- `401 Unauthorized` — Missing authenticated user.
- `404 Not Found` — Category not found.
- `500 Internal Server Error` — Server error.

Deleting a category also deletes all links belonging to that category.

---

## 4. Link APIs

Base path: `/links`

All link management and health-check endpoints require authentication.

### 4.1 Create Link

**POST** `/links`

Creates a shortened link inside a category owned by the authenticated user.

Request body:

```json
{
  "categoryId": "<CATEGORY_ID>",
  "name": "GitHub",
  "originalURL": "https://github.com"
}
```

Success response — `201 Created`:

```json
{
  "success": true,
  "message": "Link created successfully",
  "data": {
    "_id": "<LINK_ID>",
    "userId": "<USER_ID>",
    "categoryId": "<CATEGORY_ID>",
    "name": "GitHub",
    "originalURL": "https://github.com",
    "shortCode": "<SHORT_CODE>"
  }
}
```

The returned link object may contain additional database-managed fields.

Possible errors:
- `400 Bad Request` — Validation failed.
- `401 Unauthorized` — Missing authenticated user.
- `404 Not Found` — Category not found.
- `500 Internal Server Error` — Server error.

### 4.2 Get Links by Category

**GET** `/links/:categoryId`

Retrieves links belonging to a particular category of the authenticated user.

Example:

```http
GET /links/65abc123
```

Success response — `200 OK`:

```json
{
  "success": true,
  "message": "Links fetched successfully",
  "data": []
}
```

The `data` array contains the matching link documents.

Possible errors:
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Server error.

### 4.3 Delete Link

**DELETE** `/links/:id`

Deletes a link belonging to the authenticated user.

Example:

```http
DELETE /links/65abc123
```

Success response — `200 OK`:

```json
{
  "success": true,
  "message": "Link deleted successfully"
}
```

Possible errors:
- `401 Unauthorized` — Missing authenticated user.
- `404 Not Found` — Link not found.
- `500 Internal Server Error` — Server error.

### 4.4 Check All Links Health

**POST** `/links/check-health`

Checks the health of all links belonging to the authenticated user.

No request body required.

Success response — `200 OK`:

```json
{
  "success": true,
  "message": "Link health check completed",
  "data": []
}
```

The `data` array contains the updated link-health results.

Possible errors:
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Failed to check link health.

---

## 5. Analytics APIs

Base path: `/analytics`

All analytics endpoints require authentication.

### 5.1 Get Analytics Overview

**GET** `/analytics/overview`

Retrieves an overview of the authenticated user's link activity.

Success response — `200 OK`:

```json
{
  "success": true,
  "data": {
    "totalLinks": 10,
    "totalClicks": 250,
    "linkPerformance": [
      {
        "name": "GitHub",
        "shortCode": "abc123",
        "clicks": 120
      },
      {
        "name": "Documentation",
        "shortCode": "xyz789",
        "clicks": 80
      }
    ]
  }
}
```

The `linkPerformance` array is sorted by click count in descending order.

Possible errors:
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Failed to fetch analytics overview.

### 5.2 Get Recent Clicks

**GET** `/analytics/recent-clicks`

Retrieves the latest 20 click events across the authenticated user's links.

Success response — `200 OK`:

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "<CLICK_ID>",
      "linkId": {
        "_id": "<LINK_ID>",
        "name": "GitHub",
        "shortCode": "abc123"
      },
      "clickedAt": "<TIMESTAMP>",
      "referrer": "<REFERRER_OR_NULL>",
      "userAgent": "<USER_AGENT_OR_NULL>"
    }
  ]
}
```

The `linkId` field is populated with the link's name and short code. Other click fields depend on the Click model.

Possible errors:
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Failed to fetch analytics.

### 5.3 Get Traffic Trends

**GET** `/analytics/traffic-trends`

Retrieves click activity grouped by day, week, or month.

Query parameter:

| Parameter | Required | Values | Default |
|---|---|---|---|
| `period` | No | `daily`, `weekly`, `monthly` | `daily` |

Example requests:

```http
GET /analytics/traffic-trends
GET /analytics/traffic-trends?period=daily
GET /analytics/traffic-trends?period=weekly
GET /analytics/traffic-trends?period=monthly
```

Success response — `200 OK`:

```json
{
  "success": true,
  "data": [
    {
      "date": "2026-12-24",
      "clicks": 15
    },
    {
      "date": "2026-12-25",
      "clicks": 22
    }
  ]
}
```

Supported reporting windows:

- **Daily:** Today and the previous 29 days.
- **Weekly:** Current week and the previous 11 weeks.
- **Monthly:** Current month and the previous 11 months.

Date grouping uses the `Asia/Kolkata` timezone.

Possible errors:
- `400 Bad Request` — Invalid period.
- `401 Unauthorized` — Missing authenticated user.
- `500 Internal Server Error` — Failed to fetch traffic trends.

---

## 6. URL Redirection

The redirect controller is implemented separately from the supplied link router.

**GET** `/:shortcode` — intended public redirect endpoint.

Example:

```http
GET /abc123
```

Expected behavior:

1. Finds a link using its short code.
2. Increments its click count.
3. Records a click event.
4. Redirects the visitor to the original URL.

Possible responses:
- `302 Found` — Redirects to the original URL.
- `404 Not Found` — Link not found.
- `500 Internal Server Error` — Server error.

**Important:** Register this route in the application before treating it as an active documented endpoint.

---

## 7. Server Status

The server status endpoint depends on the application-level route configuration.

If configured as shown in the application:

**GET** `/`

Returns the server's health/status response.

The exact response structure should be documented from the corresponding route handler.

---

## 8. Common HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 302 | Redirect |
| 400 | Invalid request or validation failure |
| 401 | Authentication required |
| 404 | Resource not found |
| 500 | Internal server error |

---

## 9. Notes

- Protected endpoints require a valid JWT in the Authorization header.
- Users can access only their own categories, links, and analytics.
- Passwords are hashed using bcrypt before storage.
- Password reset tokens are stored as SHA-256 hashes and expire after 10 minutes.
- Reset tokens are cleared after successful password reset.
- Link health checks are performed only on the authenticated user's links.
- Analytics are calculated using click events associated with the user's links.
- Traffic trends use Indian Standard Time (IST) for date grouping.

