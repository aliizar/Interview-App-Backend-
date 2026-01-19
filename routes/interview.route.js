import express from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  startInterview,
  nextQuestion,
  completeInterview,
  myInterviews,
} from "../controllers/interview.controller.js";

const Interviewrouter = express.Router();

Interviewrouter.post("/start", authMiddleware, startInterview);
Interviewrouter.post("/next", authMiddleware, nextQuestion);
Interviewrouter.post("/complete", authMiddleware, completeInterview);
Interviewrouter.get("/my", authMiddleware, myInterviews);

export default Interviewrouter;
