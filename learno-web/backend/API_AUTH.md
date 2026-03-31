# Auth Module API Documentation

**Base URL:** `http://localhost:4000/api/auth`

---

## Overview
Authentication, registration, and user profile management.

---

## 1. Login
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/login` |
| **Auth** | None |

**Request Body:**
```json
{
  "email": "string (required, valid email)",
  "password": "string (required)",
  "role": "SUPER_ADMIN | SCHOOL_ADMIN | TEACHER | STUDENT | GUARDIAN (required)"
}
```

**Success Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "cuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "TEACHER",
    "schoolId": "school_id or null"
  }
}
```

**Error Responses:**
- `401` - Invalid email or password
- `403` - Account not registered as requested role

---

## 2. Register (Guardian Only)
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/register` |
| **Auth** | None |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)"
}
```

**Success Response (201):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "cuid",
    "fullName": "Jane Parent",
    "email": "jane@example.com",
    "role": "GUARDIAN",
    "schoolId": null
  }
}
```

**Error:** `409` - Email already in use

---

## 3. Refresh Token
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/refresh-token` |
| **Auth** | None (uses cookie) |

**Request:** Requires `refreshToken` HTTP-only cookie

**Success Response (200):**
```json
{
  "accessToken": "new_access_token"
}
```

**Error:** `401` - Invalid or expired refresh token

---

## 4. Logout
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/auth/logout` |
| **Auth** | Required |

**Success Response (200):**
```json
{
  "message": "Logged out successfully."
}
```

---

## 5. Get Current User
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/auth/me` |
| **Auth** | Required |

**Success Response (200):**
```json
{
  "user": {
    "id": "cuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "TEACHER",
    "dateOfBirth": "1990-05-15T00:00:00.000Z",
    "age": 35,
    "schoolId": "school_id",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "school": { "id": "school_id", "name": "ABC School" },
    "profile": { 
      "id": "profile_id",
      "userId": "user_id",
      "avatarUrl": "https://example.com/avatar.jpg",
      "phone": "+1234567890",
      "bio": "Teacher bio here"
    }
  }
}
```

> **Note:** `age` is automatically calculated from `dateOfBirth`.

---

## 6. Update Profile
| Property | Value |
|----------|-------|
| **Endpoint** | `PUT /api/auth/profile` |
| **Auth** | Required |

**Request Body:** (all fields optional)
```json
{
  "fullName": "string (min 2 chars)",
  "dateOfBirth": "ISO date string (e.g., '1990-05-15' or '1990-05-15T00:00:00.000Z')",
  "avatarUrl": "string (valid URL) or null",
  "phone": "string or null",
  "bio": "string (max 500 chars) or null"
}
```

**Success Response (200):**
```json
{
  "message": "Profile updated successfully.",
  "user": {
    "id": "cuid",
    "fullName": "John Doe",
    "email": "john@example.com",
    "role": "TEACHER",
    "dateOfBirth": "1990-05-15T00:00:00.000Z",
    "age": 35,
    "schoolId": "school_id",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "school": { "id": "school_id", "name": "ABC School" },
    "profile": {
      "id": "profile_id",
      "userId": "user_id",
      "avatarUrl": "https://example.com/avatar.jpg",
      "phone": "+1234567890",
      "bio": "Updated bio"
    }
  }
}
```

---

## 7. Change Password
| Property | Value |
|----------|-------|
| **Endpoint** | `PUT /api/auth/password` |
| **Auth** | Required |

**Request Body:**
```json
{
  "currentPassword": "string (required)",
  "newPassword": "string (required)"
}
```

**Success Response (200):**
```json
{
  "message": "Password changed successfully. Please log in again."
}
```

**Error Responses:**
- `401` - Current password is incorrect
- `404` - User not found

> **Note:** After changing password, the user's refresh token is invalidated and they must log in again.
