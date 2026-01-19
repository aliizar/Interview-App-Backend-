import "dotenv/config";
import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";
import Authrouter from "./routes/auth.route.js";
import Interviewrouter from "./routes/interview.route.js";

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use("/auth", Authrouter);
app.use("/interview", Interviewrouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on ${PORT}`));
