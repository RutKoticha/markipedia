import { Router } from "express";
import passport from "passport";
import { authController } from "./auth.controller";
import { userController } from "../users";
import { validateLogin } from "./auth.validation";
import { protect } from "./auth.middleware";

const router = Router();

// Email-Password Auth
router.post("/register", userController.createUser);
router.post("/login", authController.login);

router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/login",
    session: false,
  }),
  authController.socialLogin
);

router.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"], session: false })
);

router.get(
  "/github/callback",
  passport.authenticate("github", {
    failureRedirect: "/login",
    session: false,
  }),
  authController.socialLogin
);

router.post("/logout", authController.logout);
router.get("/me", protect, authController.me);

export const authRoutes = router;
