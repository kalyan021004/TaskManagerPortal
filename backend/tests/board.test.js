import { api, connectTestDB, clearDB, closeDB } from "./setup.js";

let token;
let boardId;
let boardKey;

beforeAll(async () => {
  await connectTestDB();

  // register + login
  await api.post("/api/auth/register").send({
    name: "TestUser",
    email: "test@user.com",
    password: "pass123"
  });

  const login = await api.post("/api/auth/login").send({
    email: "test@user.com",
    password: "pass123"
  });

  token = login.body.token;
});

afterAll(async () => {
  await clearDB();
  await closeDB();
});

test("Create board", async () => {
  const res = await api
    .post("/api/boards/create")
    .set("Authorization", `Bearer ${token}`)
    .send({ name: "My Board" });

  expect(res.status).toBe(200);
  boardId = res.body.board._id;
  boardKey = res.body.board.key;

  expect(boardKey).toHaveLength(6);
  expect(res.body.lanes.length).toBe(1);
  expect(res.body.columns.length).toBe(3);
});

test("Join board using key", async () => {
  const res = await api
    .post("/api/boards/join")
    .set("Authorization", `Bearer ${token}`)
    .send({ key: boardKey });

  expect(res.status).toBe(200);
  expect(res.body.board._id).toBe(boardId);
});

test("Get full board details", async () => {
  const res = await api
    .get(`/api/boards/${boardId}/full`)
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.lanes.length).toBe(1);
  expect(res.body.columns.length).toBe(3);
});
