import prisma from "../../config/prisma.js";
import { io } from "../../core/socket.js";
// ── GET Conversations ────────────────────────────────
export const getConversations = async (req, res) => {
    try {
        const userId = req.user.id; // from authenticate middleware
        const conversations = await prisma.conversation.findMany({
            where: {
                OR: [{ participantA: userId }, { participantB: userId }],
            },
            include: {
                userA: { select: { id: true, fullName: true, role: true, profile: { select: { avatarUrl: true } } } },
                userB: { select: { id: true, fullName: true, role: true, profile: { select: { avatarUrl: true } } } },
                messages: {
                    orderBy: { createdAt: "desc" },
                    take: 1, // Get latest message
                },
            },
            orderBy: { lastMessageAt: "desc" },
        });
        const formattedConversations = conversations.map((conv) => {
            const isParticipantA = conv.participantA === userId;
            const otherUser = isParticipantA ? conv.userB : conv.userA;
            // Determine unread count for this conversation
            // We could optimize this later by fetching unread counts via a group query
            return {
                id: conv.id,
                otherUser,
                lastMessage: conv.messages[0] || null,
                lastMessageAt: conv.lastMessageAt,
            };
        });
        res.json(formattedConversations);
    }
    catch (error) {
        console.error("getConversations error:", error);
        res.status(500).json({ message: "Failed to fetch conversations" });
    }
};
// ── POST Start Conversation ──────────────────────────
export const startConversation = async (req, res) => {
    try {
        const userId = req.user.id;
        const { participantId } = req.body;
        if (userId === participantId) {
            res.status(400).json({ message: "You cannot start a conversation with yourself" });
            return;
        }
        // Check if other user exists
        const otherUser = await prisma.user.findUnique({ where: { id: participantId } });
        if (!otherUser) {
            res.status(404).json({ message: "User not found" });
            return;
        }
        // Ensure they belong to the same school except SUPER_ADMIN
        if (req.user.role !== "SUPER_ADMIN" && req.user.schoolId !== otherUser.schoolId) {
            res.status(403).json({ message: "Cross-school messaging is not allowed" });
            return;
        }
        // Sort IDs alphabetically to enforce unique participantA/participantB combinations
        const [participantA, participantB] = [userId, participantId].sort();
        // Upsert conversation to avoid creating duplicate thread
        const conversation = await prisma.conversation.upsert({
            where: {
                participantA_participantB: {
                    participantA,
                    participantB,
                },
            },
            update: {},
            create: {
                participantA,
                participantB,
            },
        });
        res.status(200).json(conversation);
    }
    catch (error) {
        console.error("startConversation error:", error);
        res.status(500).json({ message: "Failed to start conversation" });
    }
};
// ── GET Messages in a Conversation ───────────────────
export const getMessages = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id: conversationId } = req.params;
        // Verify user belongs to this conversation
        const conversation = await prisma.conversation.findUnique({
            where: { id: conversationId },
        });
        if (!conversation || (conversation.participantA !== userId && conversation.participantB !== userId)) {
            res.status(403).json({ message: "You don't have access to this conversation" });
            return;
        }
        const messages = await prisma.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: "asc" },
        });
        res.json(messages);
    }
    catch (error) {
        console.error("getMessages error:", error);
        res.status(500).json({ message: "Failed to fetch messages" });
    }
};
// ── POST Send a Message ──────────────────────────────
export const sendMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id: conversationId } = req.params;
        const { content } = req.body;
        // Verify user belongs to this conversation
        const conversation = await prisma.conversation.findUnique({
            where: { id: conversationId },
        });
        if (!conversation || (conversation.participantA !== userId && conversation.participantB !== userId)) {
            res.status(403).json({ message: "You don't have access to this conversation" });
            return;
        }
        const message = await prisma.message.create({
            data: {
                conversationId,
                senderId: userId,
                content,
            },
        });
        // Update conversation lastMessageAt
        await prisma.conversation.update({
            where: { id: conversationId },
            data: { lastMessageAt: message.createdAt },
        });
        // Broadcast the new message via Socket.IO
        if (io) {
            // Broadcast to users in the conversation room
            io.to(`conversation:${conversationId}`).emit("message:new", message);
            // We can also notify the other user specifically
            const otherUserId = conversation.participantA === userId ? conversation.participantB : conversation.participantA;
            io.to(`user:${otherUserId}`).emit("message:notification", message);
        }
        res.status(201).json(message);
    }
    catch (error) {
        console.error("sendMessage error:", error);
        res.status(500).json({ message: "Failed to send message" });
    }
};
// ── PATCH Mark Message Read ──────────────────────────
export const markMessageRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id: messageId } = req.params;
        const message = await prisma.message.findUnique({
            where: { id: messageId },
        });
        if (!message) {
            res.status(404).json({ message: "Message not found" });
            return;
        }
        const conversation = await prisma.conversation.findUnique({
            where: { id: message.conversationId },
        });
        // Verify user is in conversation AND is not the sender
        if (!conversation ||
            message.senderId === userId ||
            (conversation.participantA !== userId && conversation.participantB !== userId)) {
            res.status(403).json({ message: "Cannot mark this message as read" });
            return;
        }
        const updatedMessage = await prisma.message.update({
            where: { id: messageId },
            data: { status: "READ" },
        });
        // Notify sender that the message was read
        if (io) {
            io.to(`user:${message.senderId}`).emit("message:read", {
                messageId: updatedMessage.id,
                conversationId: updatedMessage.conversationId,
            });
        }
        res.json(updatedMessage);
    }
    catch (error) {
        console.error("markMessageRead error:", error);
        res.status(500).json({ message: "Failed to mark message as read" });
    }
};
// ── GET Unread Count ─────────────────────────────────
export const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user.id;
        // Count messages in user's conversations sent by other users with status SENT or DELIVERED
        const unreadCount = await prisma.message.count({
            where: {
                conversation: {
                    OR: [{ participantA: userId }, { participantB: userId }],
                },
                senderId: { not: userId },
                status: { in: ["SENT", "DELIVERED"] },
            },
        });
        res.json({ unreadCount });
    }
    catch (error) {
        console.error("getUnreadCount error:", error);
        res.status(500).json({ message: "Failed to fetch unread count" });
    }
};
