import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function protect(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) {
      console.warn("[auth] request rejected", {
        reason: "missing_cookie",
        method: req.method,
        path: req.path,
      });
      return res.status(401).json({ message: "Not authenticated" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);

    if (!user || !user.active || user.tokenVersion !== payload.tokenVersion) {
      console.warn("[auth] request rejected", {
        reason: !user ? "user_missing" : !user.active ? "user_inactive" : "token_version_mismatch",
        method: req.method,
        path: req.path,
      });
      return res
        .status(401)
        .json({ message: "Session expired. Please log in again." });
    }

    req.user = user;
    console.info("[auth] request authenticated", {
      method: req.method,
      path: req.path,
      role: user.role,
      tokenTransport: "httpOnly-cookie",
    });
    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      console.warn("[auth] request rejected", {
        reason: error.name,
        method: req.method,
        path: req.path,
      });
      return res
        .status(401)
        .json({ message: "Session expired. Please log in again." });
    }
    console.error("protect error:", error);
    res.status(500).json({ message: "Authentication failed" });
  }
}

export function requirePasswordChanged(req, res, next) {
  if (req.user.mustChangePassword) {
    return res.status(403).json({
      message: "Password change required",
      code: "PASSWORD_CHANGE_REQUIRED",
    });
  }
  next();
}
