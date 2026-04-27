import { Request, Response, NextFunction } from "express";
import { UserService, userService } from "./users.service";
import ResponseHandler from "../../shared/response/response.handler";
import { ApiError } from "../../shared/errors/api.error";

export class UserController {
  constructor(private readonly userService: UserService) {}

  public createUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const newUser = await this.userService.createUser(req.body);
      ResponseHandler.success(res, newUser, "User created successfully!", 201);
    } catch (error) {
      next(error);
    }
  };

  public getUserById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = await this.userService.getUserById(req.params.id);
      ResponseHandler.success(res, user);
    } catch (error) {
      next(error);
    }
  };

  public getAllUsers = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { limit = "10", page = "1" } = req.query;
      const users = await this.userService.getAllUsers(
        parseInt(limit as string, 10),
        parseInt(page as string, 10)
      );
      ResponseHandler.success(res, users);
    } catch (error) {
      next(error);
    }
  };

  public updateUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const user = req.user as any;
      const targetUserId = req.params.id;

      if (!user) {
        throw new ApiError(401, "Unauthorized");
      }

      // Check if user is updating their own profile or is admin
      if (user._id.toString() !== targetUserId && user.role !== "admin") {
        throw new ApiError(403, "You can only update your own profile");
      }

      // Handle file upload if present
      let updateData = { ...req.body };
      if (req.file) {
        // Generate the public URL for the uploaded file
        const baseUrl =
          process.env.NODE_ENV === "production"
            ? process.env.BASE_URL || "http://localhost:5000"
            : "http://localhost:5000";
        updateData.avatar = `${baseUrl}/uploads/profiles/${req.file.filename}`;
      }

      const updatedUser = await this.userService.updateUser(
        req.params.id,
        updateData
      );
      ResponseHandler.success(res, updatedUser);
    } catch (error) {
      next(error);
    }
  };

  public deleteUser = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      await this.userService.deleteUser(req.params.id);
      ResponseHandler.success(res, null, "User deleted successfully!", 204);
    } catch (error) {
      next(error);
    }
  };
}

export const userController = new UserController(userService);
