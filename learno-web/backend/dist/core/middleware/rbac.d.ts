import { Request, Response, NextFunction } from "express";
/**
 * Allow only if the user has one of the allowed roles.
 * Usage: checkRole("SUPER_ADMIN", "SCHOOL_ADMIN")
 */
export declare const checkRole: (...allowedRoles: string[]) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Ensures user belongs to the same school as the target resource.
 * SUPER_ADMIN bypasses this check.
 * Reads schoolId from req.params.schoolId or req.body.schoolId
 */
export declare const sameSchoolOnly: (req: Request, res: Response, next: NextFunction) => void;
