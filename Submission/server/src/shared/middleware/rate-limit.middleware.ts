import rateLimit from "express-rate-limit";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "../errors/api.error";
import { ErrorCodes } from "../errors";

const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response, next: NextFunction) => {
    next(
      new ApiError(
        429,
        "Too many requests, please try again later.",
        ErrorCodes.RATE_LIMIT
      )
    );
  },
});

export default rateLimiter;
