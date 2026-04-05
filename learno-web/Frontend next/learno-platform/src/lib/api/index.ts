// API Barrel Export
// Centralized export for all API services and types

// HTTP Client
export { httpClient, HttpClient } from './client';

// API Services
export { authApi } from './auth';
export { schoolApi } from './school';
export { teacherApi } from './teacher';
export { guardianApi } from './guardian';
export { studentApi } from './student';
export { learnoApi } from './learno';
export { messagesApi } from './messages';

// WebSocket
export {
  webSocketService,
  WebSocketService,
  createTeacherWebSocket,
  createSessionWebSocket,
  type TeacherWSHandlers,
  type SessionWSHandlers,
} from './websocket';

// Types
export * from './types';
