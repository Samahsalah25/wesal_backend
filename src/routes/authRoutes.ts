
import { Router } from "express";

import {
  register,
  login,
  getProfile,
} from "../controllers/authController";

import { protect } from "../middleware/authMiddleware";

const router = Router();

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Get logged-in user profile
router.get("/profile", protect, getProfile);

export default router;
