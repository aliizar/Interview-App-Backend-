import express from "express";
import {
  register,
  login,
  verifyEmail,
} from "../controllers/auth.controller.js";

const Authrouter = express.Router();

Authrouter.post("/register", register);
Authrouter.post("/login", login);
Authrouter.post("/verify", verifyEmail);

export default Authrouter;
