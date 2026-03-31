import { Response } from "express";
import type { JwtPayload } from "../core/middleware/auth.middleware.js";
export declare const generateAccessToken: (payload: JwtPayload) => string;
export declare const generateRefreshToken: (payload: JwtPayload, res: Response) => string;
