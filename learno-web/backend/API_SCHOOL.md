# School Module API Documentation

**Base URL:** `http://localhost:4000/api/school`

**Auth Required:** `SCHOOL_ADMIN` role

---

## Co-Admins

### 1. Add Co-Admin
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/co-admins` |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)"
}
```

**Response (201):**
```json
{
  "message": "Co-admin created successfully.",
  "admin": {
    "id": "admin_id",
    "fullName": "Co Admin",
    "email": "coadmin@school.com",
    "role": "SCHOOL_ADMIN",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

## Teachers

### 2. Add Teacher
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/teachers` |

**Request Body:**
```json
{
  "fullName": "string (min 2 chars)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special)"
}
```

**Response (201):**
```json
{
  "message": "Teacher created successfully.",
  "teacher": {
    "id": "teacher_id",
    "fullName": "Teacher Name",
    "email": "teacher@school.com",
    "role": "TEACHER",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

### 3. Get Teachers
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/teachers` |

**Response:**
```json
{
  "teachers": [
    {
      "id": "teacher_id",
      "fullName": "Teacher Name",
      "email": "teacher@school.com",
      "role": "TEACHER",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "profile": { "avatarUrl": null, "phone": null }
    }
  ],
  "total": 1
}
```

---

### 4. Remove Teacher
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/teachers/:id` |

**Response:**
```json
{
  "message": "Teacher removed successfully."
}
```

---

## Enrollments

### 5. Get Pending Enrollments
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/enrollments/pending` |

**Response:**
```json
{
  "enrollments": [
    {
      "id": "enrollment_id",
      "status": "PENDING",
      "student": {
        "id": "student_id",
        "fullName": "Student Name",
        "email": "student@example.com",
        "dateOfBirth": "2012-03-20T00:00:00.000Z"
      },
      "class": { "id": "class_id", "name": "Grade 5A" }
    }
  ],
  "total": 1
}
```

---

### 6. Handle Enrollment
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/enrollments/handle` |

**Request Body:**
```json
{
  "enrollmentId": "string (required)",
  "action": "APPROVED | REJECTED",
  "seatNumber": "number (required when APPROVED)"
}
```

**Response (APPROVED):**
```json
{
  "message": "Enrollment approved.",
  "enrollment": {
    "id": "enrollment_id",
    "status": "APPROVED",
    "seatNumber": 15,
    "student": { "id": "student_id", "fullName": "Student Name" },
    "class": { "id": "class_id", "name": "Grade 5A" }
  }
}
```

**Response (REJECTED):**
```json
{
  "message": "Enrollment rejected."
}
```

---

## Students

### 7. Get Students
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/students` |

**Response:**
```json
{
  "students": [
    {
      "id": "student_id",
      "fullName": "Student Name",
      "email": "student@example.com",
      "role": "STUDENT",
      "dateOfBirth": "2012-03-20T00:00:00.000Z",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "enrollment": [
        {
          "status": "APPROVED",
          "seatNumber": 15,
          "class": { "id": "class_id", "name": "Grade 5A" }
        }
      ]
    }
  ],
  "total": 1
}
```

---

### 8. Remove Student
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/students/:id` |

**Response:**
```json
{
  "message": "Student removed successfully."
}
```

---

## Classes

### 9. Create Class
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/classes` |

**Request Body:**
```json
{
  "name": "string (required)"
}
```

**Response (201):**
```json
{
  "message": "Class created successfully.",
  "class": {
    "id": "class_id",
    "name": "Grade 5A",
    "schoolId": "school_id",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

---

### 10. Get Classes
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/classes` |

**Response:**
```json
{
  "classes": [
    {
      "id": "class_id",
      "name": "Grade 5A",
      "schoolId": "school_id",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "_count": { "students": 25 }
    }
  ],
  "total": 1
}
```

---

### 11. Delete Class
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/classes/:id` |

**Response:**
```json
{
  "message": "Class deleted successfully."
}
```

---

## Subjects

### 12. Create Subject
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/subjects` |

**Request Body:**
```json
{
  "name": "string (required)"
}
```

**Response (201):**
```json
{
  "message": "Subject created successfully.",
  "subject": {
    "id": "subject_id",
    "name": "Mathematics",
    "schoolId": "school_id"
  }
}
```

---

### 13. Get Subjects
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/subjects` |

**Response:**
```json
{
  "subjects": [
    { "id": "subject_id", "name": "Mathematics", "schoolId": "school_id" }
  ],
  "total": 1
}
```

---

### 14. Delete Subject
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/subjects/:id` |

**Response:**
```json
{
  "message": "Subject deleted successfully."
}
```

---

## Timetable

### 15. Create Timetable Entry
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/school/timetable` |

**Request Body:**
```json
{
  "teacherId": "string (required)",
  "classId": "string (required)",
  "subjectId": "string (required)",
  "day": "MONDAY | TUESDAY | WEDNESDAY | THURSDAY | FRIDAY | SATURDAY | SUNDAY",
  "startTime": "string (HH:MM format, e.g., '09:00')",
  "endTime": "string (HH:MM format, e.g., '10:30')"
}
```

**Response (201):**
```json
{
  "message": "Timetable entry created.",
  "timetable": {
    "id": "timetable_id",
    "day": "MONDAY",
    "startTime": "1970-01-01T09:00:00.000Z",
    "endTime": "1970-01-01T10:30:00.000Z",
    "teacher": { "id": "teacher_id", "fullName": "Teacher Name" },
    "class": { "id": "class_id", "name": "Grade 5A" },
    "subject": { "id": "subject_id", "name": "Mathematics" }
  }
}
```

---

### 16. Get Timetable
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/school/timetable` |

**Response:**
```json
{
  "timetable": [
    {
      "id": "timetable_id",
      "day": "MONDAY",
      "startTime": "1970-01-01T09:00:00.000Z",
      "endTime": "1970-01-01T10:30:00.000Z",
      "teacher": { "id": "teacher_id", "fullName": "Teacher Name" },
      "class": { "id": "class_id", "name": "Grade 5A" },
      "subject": { "id": "subject_id", "name": "Mathematics" }
    }
  ],
  "total": 1
}
```

---

### 17. Delete Timetable Entry
| Property | Value |
|----------|-------|
| **Endpoint** | `DELETE /api/school/timetable/:id` |

**Response:**
```json
{
  "message": "Timetable entry deleted successfully."
}
```
