import { Request, Response } from "express";
export declare const getConversations: (req: Request, res: Response) => Promise<void>;
export declare const startConversation: (req: Request, res: Response) => Promise<void>;
export declare const getParticipants: (req: Request, res: Response) => Promise<void>;
export declare const getMessages: (req: Request, res: Response) => Promise<void>;
export declare const sendMessage: (req: Request, res: Response) => Promise<void>;
export declare const markMessageRead: (req: Request, res: Response) => Promise<void>;
export declare const getUnreadCount: (req: Request, res: Response) => Promise<void>;
