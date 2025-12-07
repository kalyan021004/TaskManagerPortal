import mongoose from "mongoose";
import { api, connectTestDB, clearDB, closeDB } from "./setup.js";
import Lane from "../src/models/Lane.js";
import Column from "../src/models/Column.js";
import Task from "../src/models/Task.js";

let token;
let boardId;
let lane1, lane2, colTodo, colDoing;
let taskA, taskB;

beforeAll(async () => {
  await connectTestDB();

  // register + login
  await api.post("/api/auth/register").send({
    name: "User",
    email: "user@example.com",
    password: "pass1234"
  });

  const login = await api.post("/api/auth/login").send({
    email: "user@example.com",
    password: "pass1234"
  });
  token = login.body.token;

  // create board
  const res = await api
    .post("/api/boards/create")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Test Board" });

  boardId = res.body.board._id;
  const columns = res.body.columns;
  colTodo = columns.find((c) => c.slug === "todo");
  colDoing = columns.find((c) => c.slug === "in-progress");
  lane1 = res.body.lanes[0];

  // second lane
  lane2 = await Lane.create({
    board: boardId,
    name: "Backend",
    position: 1
  });

  // create 2 tasks in lane1, todo
  taskA = await Task.create({
    board: boardId,
    lane: lane1._id,
    column: colTodo._id,
    title: "Task A",
    position: 0
  });

  taskB = await Task.create({
    board: boardId,
    lane: lane1._id,
    column: colTodo._id,
    title: "Task B",
    position: 1
  });
});

afterAll(async () => {
  await clearDB();
  await closeDB();
});

test("move task within same lane/column reorder", async () => {
  const res = await api
    .post("/api/tasks/move")
    .set("Authorization", `Bearer ${token}`)
    .send({
      boardId,
      taskId: taskB._id.toString(),
      source: {
        laneId: lane1._id.toString(),
        columnId: colTodo._id.toString(),
        index: 1
      },
      destination: {
        laneId: lane1._id.toString(),
        columnId: colTodo._id.toString(),
        index: 0
      }
    });

  expect(res.status).toBe(200);

  const tasks = await Task.find({
    board: boardId,
    lane: lane1._id,
    column: colTodo._id
  }).sort({ position: 1 });

  expect(tasks[0].title).toBe("Task B");
  expect(tasks[1].title).toBe("Task A");
});

test("move task to different lane & column", async () => {
  const res = await api
    .post("/api/tasks/move")
    .set("Authorization", `Bearer ${token}`)
    .send({
      boardId,
      taskId: taskA._id.toString(),
      source: {
        laneId: lane1._id.toString(),
        columnId: colTodo._id.toString(),
        index: 1
      },
      destination: {
        laneId: lane2._id.toString(),
        columnId: colDoing._id.toString(),
        index: 0
      }
    });

  expect(res.status).toBe(200);
  const updated = await Task.findById(taskA._id);

  expect(updated.lane.toString()).toBe(lane2._id.toString());
  expect(updated.column.toString()).toBe(colDoing._id.toString());
  expect(updated.position).toBe(0);
});
