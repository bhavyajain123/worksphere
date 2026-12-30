import { Router } from "express";
import { createTask,  listTasks, getTask, updateTask,deleteTask} from "../controllers/task.controller";
import { authenticateToken } from "../middleware/auth";

const router = Router();
router.use(authenticateToken);

router.post("/", createTask);
router.get("/", listTasks);
router.get("/:id", getTask);
router.patch("/:id", updateTask);
router.delete("/:id", deleteTask);

export default router;