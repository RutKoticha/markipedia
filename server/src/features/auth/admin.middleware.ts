import { Request, Response, NextFunction } from "express";
import { ApiError } from "../../shared/errors/api.error";

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const user = req.user as any;

  if (!user) {
    throw new ApiError(401, "Unauthorized");
  }

  if (user.role !== "admin") {
    throw new ApiError(403, "Admin access required");
  }

  next();
};
