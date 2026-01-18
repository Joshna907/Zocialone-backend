import { Router } from "express";
import { register, login, getUserDetails, updateUserStage } from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/user/details", authenticateToken, getUserDetails);
router.patch("/user/stage", authenticateToken, updateUserStage);

export default router;
