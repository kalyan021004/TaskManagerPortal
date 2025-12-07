import Task from "../models/Task.js";

export const createTask = async (req, res) => {
  const { boardId } = req.params;
  const { laneId, columnId, title, description } = req.body;

  if (!laneId || !columnId || !title) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const maxPos = await Task.find({ board: boardId, lane: laneId, column: columnId })
    .sort({ position: -1 })
    .limit(1);

  const position = maxPos.length ? maxPos[0].position + 1 : 0;

  const task = await Task.create({
    board: boardId,
    lane: laneId,
    column: columnId,
    title,
    description: description || "",
    position
  });

  res.status(201).json({ task });
};

// simple update (not DnD)
export const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  task.version += 1;

  await task.save();
  res.json({ task });
};

export const deleteTask = async (req, res) => {
  const { id } = req.params;
  const task = await Task.findById(id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  await task.deleteOne();
  res.json({ message: "Task deleted" });
};

export const getBoardTasks = async (req, res) => {
  const { boardId } = req.params;
  const tasks = await Task.find({ board: boardId }).sort({ position: 1 });
  res.json({ tasks });
};

/**
 * Drag & Drop move endpoint
 * body: {
 *   boardId,
 *   taskId,
 *   source: { laneId, columnId, index },
 *   destination: { laneId, columnId, index }
 * }
 */
export const moveTask = async (req, res) => {
  const { boardId, taskId, source, destination } = req.body;

  if (!boardId || !taskId || !source || !destination) {
    return res.status(400).json({ message: "Invalid payload" });
  }

  const task = await Task.findById(taskId);
  if (!task) return res.status(404).json({ message: "Task not found" });

  // tasks in source bucket
  const sourceTasks = await Task.find({
    board: boardId,
    lane: source.laneId,
    column: source.columnId
  }).sort({ position: 1 });

  // remove from source
  const movingIndex = sourceTasks.findIndex((t) => t._id.toString() === taskId);
  if (movingIndex === -1) {
    return res.status(400).json({ message: "Task not found in source" });
  }
  const [movingTask] = sourceTasks.splice(movingIndex, 1);

  // tasks in destination bucket
  const destTasks =
    source.laneId === destination.laneId &&
    source.columnId === destination.columnId
      ? sourceTasks
      : await Task.find({
          board: boardId,
          lane: destination.laneId,
          column: destination.columnId
        }).sort({ position: 1 });

  // insert into destTasks at index
  destTasks.splice(destination.index, 0, movingTask);

  // update sourceTasks positions if bucket changed
  const toUpdate = [];

  if (source.laneId !== destination.laneId || source.columnId !== destination.columnId) {
    sourceTasks.forEach((t, idx) => {
      if (t.position !== idx) {
        t.position = idx;
        toUpdate.push(t.save());
      }
    });
  }

  // update dest tasks (lane, column, position)
  destTasks.forEach((t, idx) => {
    t.lane = destination.laneId;
    t.column = destination.columnId;
    t.position = idx;
    t.version += 1;
    toUpdate.push(t.save());
  });

  await Promise.all(toUpdate);

  const updatedTask = await Task.findById(taskId);

  res.json({ task: updatedTask });
};
