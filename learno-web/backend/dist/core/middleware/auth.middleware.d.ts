import { Request, Response, NextFunction } from "express";
export interface JwtPayload {
    id: string;
    role: string;
    schoolId: string;
}
declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}
/**
 * Verify the Bearer token and attach the decoded payload to req.user
 */
export declare const authenticate: (req: Request, res: Response, next: NextFunction) => void;
