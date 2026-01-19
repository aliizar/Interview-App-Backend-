import { config } from "dotenv";

config({ path: `.env}` });

export const { GROQ_API_KEY, MONGO_URI, JWT_SECRET, EMAIL_USER, EMAIL_PASS } =
  process.env;
