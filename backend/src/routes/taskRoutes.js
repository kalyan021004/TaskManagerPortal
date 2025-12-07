import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createTask,
  updateTask,
  deleteTask,
  getBoardTasks,
  moveTask
} from "../controllers/taskController.js";

const router = express.Router();

router.get("/board/:boardId", protect, getBoardTasks);
router.post("/board/:boardId", protect, createTask);
router.put("/:id", protect, updateTask);
router.delete("/:id", protect, deleteTask);
router.post("/move", protect, moveTask);

export default router;
