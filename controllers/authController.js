import bcrypt from "bcryptjs";
import User from "../models/User.js";
import {
  generateAccessToken,
  generateRefreshToken,
  getRefreshCookieOptions,
  REFRESH_COOKIE,
  verifyRefreshToken,
} from "../utils/tokens.js";

const setRefreshCookie = (res, token) =>
  res.cookie(REFRESH_COOKIE, token, getRefreshCookieOptions());

const clearRefreshCookie = (res) =>
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api",
  });

const authResponsePayload = (user, accessToken) => ({
  token: accessToken,
  user: { id: user._id, name: user.name, email: user.email, role: user.role },
});

export const register = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (role === "admin") {
    return res.status(400).json({ message: "Admin accounts cannot be self-registered" });
  }
  const safeRole = role === "host" ? "host" : "guest";
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role: safeRole,
  });

  user.tokenVersion += 1;
  await user.save();

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  setRefreshCookie(res, refreshToken);

  res.status(201).json(authResponsePayload(user, accessToken));
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  user.tokenVersion += 1;
  await user.save();

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  setRefreshCookie(res, refreshToken);

  res.json(authResponsePayload(user, accessToken));
};

export const refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    clearRefreshCookie(res);
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  if (decoded.typ !== "refresh") {
    clearRefreshCookie(res);
    return res.status(401).json({ message: "Invalid refresh token" });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    clearRefreshCookie(res);
    return res.status(401).json({ message: "User not found" });
  }

  if (decoded.tokenVersion !== user.tokenVersion) {
    clearRefreshCookie(res);
    return res.status(401).json({ message: "Session expired due to a new login" });
  }

  const accessToken = generateAccessToken(user);
  const nextRefresh = generateRefreshToken(user);
  setRefreshCookie(res, nextRefresh);

  res.json(authResponsePayload(user, accessToken));
};

export const logout = async (req, res) => {
  req.user.tokenVersion += 1;
  await req.user.save();
  clearRefreshCookie(res);
  res.json({ message: "Logged out successfully" });
};
