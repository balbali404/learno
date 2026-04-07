import { Server } from "socket.io";
import jwt from "jsonwebtoken";
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
export let io;
export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: ["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3000"],
            methods: ["GET", "POST"],
            credentials: true,
        },
    });
    // Authentication middleware for Socket.IO
    io.use((socket, next) => {
        const token = socket.handshake.auth.token || socket.handshake.headers["authorization"]?.replace("Bearer ", "");
        if (!token) {
            return next(new Error("Authentication error: No token provided"));
        }
        try {
            const decoded = jwt.verify(token, JWT_ACCESS_SECRET);
            // Attach user to socket
            socket.user = decoded;
            next();
        }
        catch (err) {
            next(new Error("Authentication error: Invalid token"));
        }
    });
    io.on("connection", (socket) => {
        const user = socket.user;
        console.log(`🔌 Socket connected: User ${user.id} (${user.role})`);
        // Let user join their own private room for direct events
        socket.join(`user:${user.id}`);
        // Join a conversation room
        socket.on("conversation:join", (conversationId) => {
            socket.join(`conversation:${conversationId}`);
            console.log(`User ${user.id} joined conversation: ${conversationId}`);
        });
        // Leave a conversation room
        socket.on("conversation:leave", (conversationId) => {
            socket.leave(`conversation:${conversationId}`);
            console.log(`User ${user.id} left conversation: ${conversationId}`);
        });
        socket.on("disconnect", () => {
            console.log(`🔌 Socket disconnected: User ${user.id}`);
        });
    });
    return io;
};
