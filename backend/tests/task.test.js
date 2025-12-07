import mongoose from "mongoose";
import Lane from "../src/models/Lane.js";
import Column from "../src/models/Column.js";
import Task from "../src/models/Task.js";
import { api, connectTestDB, clearDB, closeDB } from "./setup.js";

let token;
let boardId;
let laneId;
let columnId;
let taskId;

beforeAll(async () => {
  await connectTestDB();

  // register & login
  await api.post("/api/auth/register").send({
    name: "Tester",
    email: "tester@test.com",
    password: "pass123"
  });

  const login = await api.post("/api/auth/login").send({
    email: "tester@test.com",
    password: "pass123"
  });

  token = login.body.token;

  // create board
  const boardRes = await api
    .post("/api/boards/create")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "Board" });

  boardId = boardRes.body.board._id;
  laneId = boardRes.body.lanes[0]._id;
  columnId = boardRes.body.columns[0]._id;
});

afterAll(async () => {
  await clearDB();
  await closeDB();
});

test("Create task", async () => {
  const res = await api
    .post(`/api/tasks/board/${boardId}`)
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Task 1",
      laneId,
      columnId
    });

  expect(res.status).toBe(201);
  taskId = res.body.task._id;
});

test("Update task", async () => {
  const res = await api
    .put(`/api/tasks/${taskId}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Updated Task" });

  expect(res.status).toBe(200);
  expect(res.body.task.title).toBe("Updated Task");
});

test("Delete task", async () => {
  const res = await api
    .delete(`/api/tasks/${taskId}`)
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
});
