import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import env from "../config/env.js";

// Hashing round count
const SALT_ROUNDS = 10;

/**
 * Hashes a plain-text password using bcrypt.
 */
export const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compares plain password with database hash.
 */
export const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

/**
 * Generates short-term authentication JWT Access Token.
 */
export const generateAccessToken = (user) => {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

/**
 * Generates long-term token to rotate/re-issue access token.
 */
export const generateRefreshToken = (user) => {
  return jwt.sign({ id: user.id, jti: uuidv4() }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
};

export default {
  hashPassword,
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
};
