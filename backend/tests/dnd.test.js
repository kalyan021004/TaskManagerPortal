import Lane from "../src/models/Lane.js";
import Column from "../src/models/Column.js";
import Task from "../src/models/Task.js";
import { api, connectTestDB, clearDB, closeDB } from "./setup.js";

let token;
let boardId;
let lane1, lane2, colTodo, colDoing;
let taskA, taskB;

beforeAll(async () => {
  await connectTestDB();

  // register & login
  await api.post("/api/auth/register").send({
    name: "DND",
    email: "dnd@test.com",
    password: "pass123"
  });

  const login = await api.post("/api/auth/login").send({
    email: "dnd@test.com",
    password: "pass123"
  });

  token = login.body.token;

  // create board
  const boardRes = await api
    .post("/api/boards/create")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "DND Board" });

  boardId = boardRes.body.board._id;
  lane1 = boardRes.body.lanes[0];
  colTodo = boardRes.body.columns.find((c) => c.slug === "todo");
  colDoing = boardRes.body.columns.find((c) => c.slug === "in-progress");

  // create second lane
  lane2 = await Lane.create({
    board: boardId,
    name: "Second Lane",
    position: 1
  });

  // create two tasks in lane1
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

test("Move task inside same lane-column (reorder)", async () => {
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

test("Move task to another lane & another column", async () => {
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

  const updatedTask = await Task.findById(taskA._id);

  expect(updatedTask.lane.toString()).toBe(lane2._id.toString());
  expect(updatedTask.column.toString()).toBe(colDoing._id.toString());
  expect(updatedTask.position).toBe(0);
});
