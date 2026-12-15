import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { validate } from "../utils/validate.js";
import { loginSchema, registerSchema } from "../validators/schemas.js";

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

export const register = asyncHandler(async (req, res) => {
  const data = validate(registerSchema, req.body);
  const existing = await User.exists({ email: data.email });
  if (existing) throw new AppError("An account with that email already exists", 409);

  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await User.create({
    name: data.name,
    email: data.email,
    passwordHash,
    role: data.role,
    collegeName: data.collegeName
  });
  res.status(201).json({ token: signToken(user.id), user });
});

export const login = asyncHandler(async (req, res) => {
  const data = validate(loginSchema, req.body);
  const user = await User.findOne({ email: data.email }).select("+passwordHash");
  const passwordMatches = user && await bcrypt.compare(data.password, user.passwordHash);
  if (!passwordMatches) throw new AppError("Email or password is incorrect", 401);

  res.json({ token: signToken(user.id), user });
});

export const currentUser = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
