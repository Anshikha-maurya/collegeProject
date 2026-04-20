import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app.js";
import User from "../models/User.js";

describe("Auth", () => {
  it("rejects public self-registration as admin", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Hacker",
      email: "hacker@example.com",
      password: "password1",
      role: "admin",
    });
    expect(res.status).toBe(400);
  });

  it("login sets refresh cookie and refresh issues new access token", async () => {
    await User.create({
      name: "Test",
      email: "test@example.com",
      password: await bcrypt.hash("password1", 10),
      role: "guest",
      tokenVersion: 0,
    });

    const agent = request.agent(app);
    const loginRes = await agent.post("/api/auth/login").send({
      email: "test@example.com",
      password: "password1",
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.token).toBeTruthy();
    expect(loginRes.headers["set-cookie"]?.some((c) => c.includes("refreshToken"))).toBe(true);

    const refreshRes = await agent.post("/api/auth/refresh").send();
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.token).toBeTruthy();
    expect(refreshRes.body.user.email).toBe("test@example.com");
  });

  it("invalidates prior refresh after new login (single session)", async () => {
    await User.create({
      name: "Test",
      email: "u@example.com",
      password: await bcrypt.hash("password1", 10),
      role: "guest",
      tokenVersion: 0,
    });

    const agentA = request.agent(app);
    await agentA.post("/api/auth/login").send({ email: "u@example.com", password: "password1" });

    const agentB = request.agent(app);
    await agentB.post("/api/auth/login").send({ email: "u@example.com", password: "password1" });

    const stale = await agentA.post("/api/auth/refresh").send();
    expect(stale.status).toBe(401);
  });
});
