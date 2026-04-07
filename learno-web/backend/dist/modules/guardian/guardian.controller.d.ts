import { Request, Response, NextFunction } from "express";
export declare const createStudent: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getStudents: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getStudentDetail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getStudentProgress: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getSchools: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getSchoolClasses: (req: Request, res: Response, next: NextFunction) => Promise<void>;
