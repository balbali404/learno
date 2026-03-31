# Learno SDC — Student API Documentation

## Overview
API endpoints for student learning management, XP tracking, achievements, and lesson access.

**Base URL:** `/api/student`

---

## Authentication
All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

---

# 📚 Lesson Endpoints

## 1. Get All Lessons
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/lessons` |
| **Auth** | JWT Required |
| **Roles** | STUDENT, TEACHER |

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status: `DRAFT`, `APPROVED`, `REJECTED`, `ARCHIVED` (Teachers only) |
| `subjectId` | string | Filter by subject |
| `difficulty` | string | Filter by difficulty: `BEGINNER`, `INTERMEDIATE`, `ADVANCED` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20, max: 50) |

**Response:**
```json
{
  "lessons": [
    {
      "id": "clxx...",
      "title": "Introduction to Biology",
      "description": "Learn the basics of living organisms",
      "status": "APPROVED",
      "difficulty": "BEGINNER",
      "gradeLevel": 10,
      "totalDurationMin": 25,
      "totalXP": 120,
      "subject": { "id": "...", "name": "Biology", "color": "#2DD4BF" },
      "chapters": [
        { "id": "...", "chapterNumber": 1, "title": "What is Life?", "xpReward": 30 }
      ],
      "_count": { "progress": 45 }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

---

## 2. Get Draft Lessons (Teacher Only)
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/lessons/drafts` |
| **Auth** | JWT Required |
| **Roles** | TEACHER |

**Description:** Get all draft lessons awaiting teacher approval.

**Response:**
```json
[
  {
    "id": "clxx...",
    "title": "Cell Division",
    "status": "DRAFT",
    "session": { "id": "...", "actualStart": "2024-01-15T09:00:00Z" },
    "chapters": [
      { "id": "...", "title": "Mitosis", "summary": "..." }
    ]
  }
]
```

---

## 3. Get Lesson Detail
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/lessons/:lessonId` |
| **Auth** | JWT Required |
| **Roles** | STUDENT, TEACHER |

**Response:**
```json
{
  "id": "clxx...",
  "title": "Introduction to Biology",
  "description": "...",
  "status": "APPROVED",
  "difficulty": "BEGINNER",
  "totalXP": 120,
  "learningObjectives": ["Understand cell structure", "..."],
  "keyVocabulary": [{ "term": "Cell", "definition": "..." }],
  "chapters": [
    {
      "id": "ch_xxx",
      "chapterNumber": 1,
      "title": "What is Life?",
      "content": "Full chapter content...",
      "summary": "Brief summary",
      "durationMin": 5,
      "xpReward": 30,
      "keyInsight": "A human body replaces 330 billion cells daily",
      "keyPoints": ["Point 1", "Point 2"]
    }
  ]
}
```

---

## 4. Approve Lesson (Teacher Only)
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/student/lessons/approve` |
| **Auth** | JWT Required |
| **Roles** | TEACHER |

**Request Body:**
```json
{
  "lessonId": "clxx..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Lesson approved and published",
  "lesson": {
    "id": "clxx...",
    "status": "APPROVED",
    "approvedBy": "teacher_id",
    "approvedAt": "2024-01-15T10:00:00Z"
  }
}
```

---

## 5. Reject Lesson (Teacher Only)
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/student/lessons/reject` |
| **Auth** | JWT Required |
| **Roles** | TEACHER |

**Request Body:**
```json
{
  "lessonId": "clxx...",
  "reason": "Content needs revision - unclear explanations in chapter 2"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Lesson rejected",
  "lesson": {
    "id": "clxx...",
    "status": "REJECTED",
    "rejectionReason": "Content needs revision..."
  }
}
```

---

# 🎮 Student Progress Endpoints

## 6. Get Student Dashboard
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/dashboard` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Response:**
```json
{
  "xp": {
    "totalXP": 1250,
    "currentLevel": 5,
    "xpToNextLevel": 250,
    "currentStreak": 7,
    "longestStreak": 14,
    "dailyGoalXP": 50,
    "dailyXPEarned": 30
  },
  "recentProgress": [
    {
      "id": "...",
      "lessonId": "...",
      "progressPercent": 60,
      "xpEarned": 60,
      "lesson": {
        "title": "Cell Biology",
        "totalXP": 100,
        "subject": { "name": "Biology", "color": "#2DD4BF" }
      }
    }
  ],
  "newAchievements": [
    {
      "achievement": { "name": "First Steps", "xpReward": 50 }
    }
  ],
  "availableLessonsCount": 24
}
```

---

## 7. Get Student XP
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/xp` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Response:**
```json
{
  "id": "...",
  "studentId": "...",
  "totalXP": 1250,
  "currentLevel": 5,
  "xpToNextLevel": 250,
  "currentStreak": 7,
  "longestStreak": 14,
  "lastActivityDate": "2024-01-15T10:00:00Z",
  "dailyGoalXP": 50,
  "dailyXPEarned": 30,
  "dailyLessonsTarget": 1,
  "dailyLessonsDone": 0,
  "subjectMastery": { "Biology": 75, "Physics": 60 }
}
```

---

## 8. Get Student Progress
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/progress` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Response:**
```json
[
  {
    "id": "...",
    "lessonId": "...",
    "chaptersCompleted": 3,
    "progressPercent": 60,
    "xpEarned": 90,
    "timeSpentMin": 15,
    "isCompleted": false,
    "lastAccessedAt": "2024-01-15T10:00:00Z",
    "lesson": {
      "id": "...",
      "title": "Cell Biology",
      "totalXP": 150
    }
  }
]
```

---

## 9. Start Lesson
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/student/lessons/start` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Request Body:**
```json
{
  "lessonId": "clxx..."
}
```

**Response:**
```json
{
  "success": true,
  "progress": {
    "id": "...",
    "lessonId": "...",
    "chaptersCompleted": 0,
    "progressPercent": 0
  },
  "chapters": [
    { "id": "ch_1", "chapterNumber": 1, "title": "Introduction" },
    { "id": "ch_2", "chapterNumber": 2, "title": "Main Concepts" }
  ]
}
```

---

## 10. Complete Chapter
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/student/chapters/complete` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Request Body:**
```json
{
  "chapterId": "ch_xxx",
  "timeSpentMin": 5
}
```

**Response:**
```json
{
  "success": true,
  "xpEarned": 30,
  "totalXP": 1280,
  "progressPercent": 60,
  "lessonCompleted": false,
  "newAchievements": [
    { "id": "ach_1", "name": "Knowledge Seeker", "xpReward": 50 }
  ]
}
```

---

## 11. Rate Lesson
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/student/lessons/rate` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Request Body:**
```json
{
  "lessonId": "clxx...",
  "rating": 5
}
```

**Response:**
```json
{
  "success": true,
  "message": "Rating submitted"
}
```

---

# 🏆 Achievement Endpoints

## 12. Get All Achievements
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/achievements` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Response:**
```json
[
  {
    "id": "ach_first_lesson",
    "name": "First Steps",
    "description": "Complete your first lesson",
    "icon": "🎯",
    "category": "LEARNING",
    "xpReward": 50,
    "unlocked": true,
    "unlockedAt": "2024-01-10T10:00:00Z",
    "isNew": false
  },
  {
    "id": "ach_1000xp",
    "name": "XP Master",
    "description": "Earn 1000 XP",
    "xpRequired": 1000,
    "xpReward": 100,
    "unlocked": false,
    "unlockedAt": null
  }
]
```

---

## 13. Get Unlocked Achievements
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/student/achievements/unlocked` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Response:**
```json
[
  {
    "id": "...",
    "achievementId": "ach_first_lesson",
    "unlockedAt": "2024-01-10T10:00:00Z",
    "xpAwarded": 50,
    "isNew": false,
    "achievement": {
      "name": "First Steps",
      "description": "Complete your first lesson",
      "icon": "🎯"
    }
  }
]
```

---

## 14. Mark Achievement Seen
| Property | Value |
|----------|-------|
| **Endpoint** | `PATCH /api/student/achievements/:achievementId/seen` |
| **Auth** | JWT Required |
| **Roles** | STUDENT |

**Response:**
```json
{
  "success": true
}
```

---

# 📊 Lesson Status Flow

```
AI Generates Lesson → DRAFT → Teacher Reviews
                              ↓
                     ┌───────┴───────┐
                     ↓               ↓
                 APPROVED        REJECTED
                     ↓               
            (visible to students)    
                     ↓
                 ARCHIVED (optional)
```

| Status | Description |
|--------|-------------|
| `DRAFT` | AI-generated lesson waiting for teacher approval |
| `APPROVED` | Teacher approved, visible to students |
| `REJECTED` | Teacher rejected (with reason) |
| `ARCHIVED` | No longer active |

---

# 🔔 Socket.IO Events

Students and teachers receive real-time updates via Socket.IO.

**Student Events:**
- `xp:earned` - XP earned from completing chapter
- `achievement:unlocked` - New achievement unlocked

**Teacher Events:**
- `lesson:approved` - Lesson was approved

---

# 📝 Data Types

## Lesson Status
```typescript
enum LessonStatus {
  DRAFT       // AI-generated, waiting for approval
  APPROVED    // Teacher approved
  REJECTED    // Teacher rejected
  ARCHIVED    // No longer active
}
```

## Difficulty Level
```typescript
enum DifficultyLevel {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}
```

## Achievement Category
```typescript
enum AchievementCategory {
  LEARNING      // Complete lessons, chapters
  STREAK        // Daily login streaks
  MASTERY       // Subject mastery
  ENGAGEMENT    // Time spent, interactions
  MILESTONE     // XP milestones
}
```

---

**Last Updated:** 2024-03-31
