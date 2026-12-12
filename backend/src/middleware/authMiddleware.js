import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { AppError } from "../utils/AppError.js";
import { findById } from "../models/userModel.js";

function extractToken(req) {
  const cookieToken = req.cookies?.[COOKIE_NAME];
  if (cookieToken) return cookieToken;

  const authHeader = req.headers?.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function protect(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  if (user.status === "suspended") {
    throw new AppError("Your account has been suspended", 403);
  }

  req.userId = user.user_id;
  req.userRole = user.role;
  req.user = user;
  next();
}

export async function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const user = await findById(decoded.id);
    if (user && user.status !== "suspended") {
      req.userId = user.user_id;
      req.userRole = user.role;
      req.user = user;
    }
  } catch {
    // Guest fallback when optional token is invalid/expired
  }
  next();
}

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      throw new AppError("You do not have permission to perform this action", 403);
    }
    next();
  };
}
