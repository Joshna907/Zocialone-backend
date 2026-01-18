import { Router } from "express";
import { createComplaint, updateComplaintStatus, getComplaintMetrics } from "../controllers/complaintController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.post("/complaints", authenticateToken, createComplaint);
router.patch("/complaints/:id/status", authenticateToken, updateComplaintStatus);
router.get("/complaints/:id/metrics", authenticateToken, getComplaintMetrics);

export default router;
