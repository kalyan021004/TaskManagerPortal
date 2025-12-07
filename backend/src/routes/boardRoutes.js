import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  createBoard,
  joinBoardByKey,
  getBoardFull
} from "../controllers/boardController.js";

const router = express.Router();

router.post("/create", protect, createBoard);
router.post("/join", protect, joinBoardByKey);
router.get("/:boardId/full", protect, getBoardFull);

export default router;
