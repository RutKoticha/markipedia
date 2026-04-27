import { Request, Response, NextFunction } from "express";
import { AuthService, authService } from "./auth.service";
import ResponseHandler from "../../shared/response/response.handler";
import { IUserDocument } from "../users/users.model";
import { config } from "../../shared/config/config";
import { userService } from "../users/users.service";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  public login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { email, password } = req.body;

      const { token, user } = await this.authService.login(email, password);

      res.cookie("auth_token", token, {
        httpOnly: true,
        secure: config.isProduction(),
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7,
      });

      const userData = {
        _id: user._id.toString(),
        displayName: user.displayName,
        avatar: user.avatar || "",
        role: user.role,
        email: user.email,
      };

      ResponseHandler.success(
        res,
        { user: userData },
        "Logged in successfully!"
      );
    } catch (error) {
      next(error);
    }
  };

  public socialLogin = (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      const user = req.user as IUserDocument;
      const token = this.authService.socialLogin(user);

      const userData = {
        _id: user._id.toString(),
        displayName: user.displayName,
        avatar: user.avatar || "",
        role: user.role,
        email: user.email,
      };

      const data = {
        token,
        user: userData,
      };

      const encodedData = encodeURIComponent(JSON.stringify(data));

      res.cookie("auth_token", token, {
        httpOnly: true,
        secure: config.isProduction(),
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 7,
      });

      res.redirect(`http://localhost:5173/auth/callback?data=${encodedData}`);
    } catch (error) {
      next(error);
    }
  };

  public logout = (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Clear the auth_token cookie with the same options used when setting it
      res.clearCookie("auth_token", {
        httpOnly: true,
        secure: config.isProduction(),
        sameSite: "lax",
        path: "/", // Ensure we clear from the correct path
      });

      ResponseHandler.success(res, null, "Logged out successfully");
    } catch (error) {
      next(error);
    }
  };

  public me = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = req.user as IUserDocument;
      if (!user) {
        return ResponseHandler.error(
          res,
          { message: "User not authenticated" },
          req,
          401
        );
      }

      // Fetch fresh user data from database
      const freshUserData = await userService.getUserById(user._id.toString());

      // Return user data in the expected format
      const userData = {
        _id: freshUserData._id.toString(),
        displayName: freshUserData.displayName,
        avatar: freshUserData.avatar || "",
        role: freshUserData.role,
        email: freshUserData.email,
      };

      ResponseHandler.success(
        res,
        userData,
        "User data retrieved successfully"
      );
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController(authService);
