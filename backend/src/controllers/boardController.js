import crypto from "crypto";
import Board from "../models/Board.js";
import Lane from "../models/Lane.js";
import Column from "../models/Column.js";
import Task from "../models/Task.js";

const generateUniqueKey = async () => {
  while (true) {
    const key = crypto.randomBytes(3).toString("hex");
    const exists = await Board.findOne({ key });
    if (!exists) return key;
  }
};

export const createBoard = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: "Board name required" });

  const key = await generateUniqueKey();

  const board = await Board.create({
    name,
    key,
    createdBy: req.user._id
  });

  // create default lanes and columns
  const [lane] = await Lane.create([
    { board: board._id, name: "General", position: 0 }
  ]);

  const columns = await Column.create([
    { board: board._id, name: "To Do", slug: "todo", position: 0 },
    { board: board._id, name: "In Progress", slug: "in-progress", position: 1 },
    { board: board._id, name: "Done", slug: "done", position: 2 }
  ]);

  res.json({ board, lanes: [lane], columns });
};

export const joinBoardByKey = async (req, res) => {
  const { key } = req.body;
  const board = await Board.findOne({ key });
  if (!board) return res.status(404).json({ message: "Invalid board key" });

  // fetch lanes, columns, tasks
  const lanes = await Lane.find({ board: board._id }).sort({ position: 1 });
  const columns = await Column.find({ board: board._id }).sort({ position: 1 });
  const tasks = await Task.find({ board: board._id }).sort({ position: 1 });

  res.json({ board, lanes, columns, tasks });
};

export const getBoardFull = async (req, res) => {
  const { boardId } = req.params;

  const board = await Board.findById(boardId);
  if (!board) return res.status(404).json({ message: "Board not found" });

  const lanes = await Lane.find({ board: boardId }).sort({ position: 1 });
  const columns = await Column.find({ board: boardId }).sort({ position: 1 });
  const tasks = await Task.find({ board: boardId }).sort({ position: 1 });

  res.json({ board, lanes, columns, tasks });
};
