
import { Router } from "express";
import {
  listActivityLogs,
  getActivityLogById,
} from "../controllers/activityLog.controller";
import { authenticateToken } from "../middleware/auth";

const router = Router();

router.use(authenticateToken);

router.get("/", listActivityLogs);
router.get("/:id", getActivityLogById);

export default router;
