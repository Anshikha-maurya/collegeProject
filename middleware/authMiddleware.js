import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate("wishlist");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Enforce single active session through token version.
    if (decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({ message: "Session expired due to a new login" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate("wishlist");
    if (user && decoded.tokenVersion === user.tokenVersion) {
      req.user = user;
    }
  } catch {
    // silently ignore invalid token for optional auth
  }

  next();
};

export const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

export const hostOnly = (req, res, next) => {
  if (!["host", "admin"].includes(req.user.role)) {
    return res.status(403).json({ message: "Host access required" });
  }
  next();
};

export const bookingAllowed = (req, res, next) => {
  if (!["guest", "host"].includes(req.user.role)) {
    return res.status(403).json({ message: "Only guest or host accounts can book" });
  }
  next();
};
