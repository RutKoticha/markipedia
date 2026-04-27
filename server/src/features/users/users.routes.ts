import { Router } from "express";
import { userController } from "./users.controller";
import { protect } from "../auth/auth.middleware";
import { requireAdmin } from "../auth/admin.middleware";
import { uploadSingleProfileImage } from "../../shared/middleware/upload.middleware";

const router = Router();

router.post("/", protect, requireAdmin, userController.createUser);
router.get("/", protect, requireAdmin, userController.getAllUsers);
router.get("/:id", userController.getUserById); // Public route for user profiles
router.patch(
  "/:id",
  protect,
  uploadSingleProfileImage,
  userController.updateUser
); // Users can update their own profile
router.delete("/:id", protect, requireAdmin, userController.deleteUser);

export const usersRoutes = router;
