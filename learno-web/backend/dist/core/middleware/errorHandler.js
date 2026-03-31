/**
 * Global error handler — returns structured JSON errors.
 */
export function errorHandler(err, _req, res, _next) {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    console.error(`[Error] ${statusCode} — ${message}`);
    if (process.env.NODE_ENV === "development") {
        console.error(err.stack);
    }
    res.status(statusCode).json({
        error: message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
}
