import { api, connectTestDB, clearDB, closeDB } from "./setup.js";

let token;

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await clearDB();
  await closeDB();
});

test("register + login + profile", async () => {
  const reg = await api.post("/api/auth/register").send({
    name: "Kalyan",
    email: "kalyan@example.com",
    password: "password123"
  });
  expect(reg.status).toBe(201);
  expect(reg.body.user.email).toBe("kalyan@example.com");

  const login = await api.post("/api/auth/login").send({
    email: "kalyan@example.com",
    password: "password123"
  });
  expect(login.status).toBe(200);
  token = login.body.token;

  const me = await api
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);

  expect(me.status).toBe(200);
  expect(me.body.user.email).toBe("kalyan@example.com");
});
