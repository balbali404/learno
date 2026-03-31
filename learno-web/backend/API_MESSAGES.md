# Messages Module API Documentation

**Base URL:** `http://localhost:4000/api/messages`

**Auth Required:** Any authenticated user

---

### 1. Get Conversations
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/messages/conversations` |

**Response:**
```json
[
  {
    "id": "conversation_id",
    "otherUser": {
      "id": "user_id",
      "fullName": "Other User",
      "role": "TEACHER",
      "profile": { "avatarUrl": null }
    },
    "lastMessage": {
      "id": "message_id",
      "content": "Hello!",
      "senderId": "user_id",
      "createdAt": "2024-01-15T10:00:00.000Z"
    },
    "lastMessageAt": "2024-01-15T10:00:00.000Z"
  }
]
```

---

### 2. Start Conversation
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/messages/conversations` |

**Request Body:**
```json
{
  "participantId": "string (required, other user's ID)"
}
```

**Response (200):**
```json
{
  "id": "conversation_id",
  "participantA": "user_id_1",
  "participantB": "user_id_2",
  "lastMessageAt": null,
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

**Errors:**
- `400` - Cannot start conversation with yourself
- `403` - Cross-school messaging not allowed
- `404` - User not found

---

### 3. Get Messages
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/messages/conversations/:id/messages` |

**Response:**
```json
[
  {
    "id": "message_id",
    "conversationId": "conversation_id",
    "senderId": "user_id",
    "content": "Hello!",
    "status": "SENT",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
]
```

**Error:** `403` - You don't have access to this conversation

---

### 4. Send Message
| Property | Value |
|----------|-------|
| **Endpoint** | `POST /api/messages/conversations/:id/messages` |

**Request Body:**
```json
{
  "content": "string (required, non-empty)"
}
```

**Response (201):**
```json
{
  "id": "message_id",
  "conversationId": "conversation_id",
  "senderId": "user_id",
  "content": "Hello!",
  "status": "SENT",
  "createdAt": "2024-01-15T10:00:00.000Z"
}
```

---

### 5. Mark Message as Read
| Property | Value |
|----------|-------|
| **Endpoint** | `PATCH /api/messages/:id/read` |

**Response:**
```json
{
  "id": "message_id",
  "status": "READ",
  "..."
}
```

---

### 6. Get Unread Count
| Property | Value |
|----------|-------|
| **Endpoint** | `GET /api/messages/unread-count` |

**Response:**
```json
{
  "unreadCount": 5
}
```

---

## Socket.IO Events for Messaging

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `conversation:join` | `conversationId: string` | Join conversation room |
| `conversation:leave` | `conversationId: string` | Leave conversation room |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `Message` object | New message in joined conversation |
| `message:notification` | `Message` object | New message notification |
| `message:read` | `{ messageId, conversationId }` | Message marked as read |
