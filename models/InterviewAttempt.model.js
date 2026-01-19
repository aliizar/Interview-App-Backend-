import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, default: "" },
});

const interviewAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    difficulty: { type: String, required: true },
    questions: { type: [questionSchema], default: [] },
    answers: { type: [String], default: [] },
    currentIndex: { type: Number, default: 0 },
    evaluation: {
      strengths: String,
      weaknesses: String,
      improvement: String,
      score: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("InterviewAttempt", interviewAttemptSchema);
