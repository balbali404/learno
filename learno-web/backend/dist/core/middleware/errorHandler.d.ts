import { Request, Response, NextFunction } from "express";
interface AppError extends Error {
    statusCode?: number;
}
/**
 * Global error handler — returns structured JSON errors.
 */
export declare function errorHandler(err: AppError, _req: Request, res: Response, _next: NextFunction): void;
export {};
