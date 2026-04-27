import passport from "passport";
import { Request, Response, NextFunction } from "express";

export const protect = passport.authenticate("jwt", { session: false });

export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  passport.authenticate("jwt", { session: false }, (err: any, user: any) => {
    if (err) {
      return next(err);
    }
    // Set user if authentication was successful, but don't fail if not
    if (user) {
      req.user = user;
    }
    next();
  })(req, res, next);
};
