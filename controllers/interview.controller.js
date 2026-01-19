import InterviewAttempt from "../models/InterviewAttempt.model.js";
import Groq from "groq-sdk";
import { GROQ_API_KEY } from "../config/env.js";

const groq = new Groq({ apiKey: GROQ_API_KEY });

export const startInterview = async (req, res) => {
  try {
    const { title, difficulty } = req.body;

    if (!title || !difficulty) {
      return res.status(400).json({
        error: "title and difficulty are required",
      });
    }

    const prompt = `
      You are an expert interviewer.
      Start a structured interview for role: ${title}.
      Difficulty: ${difficulty}.
      Ask only the FIRST question.
      Keep it short and challenging.
      And dont start your question like this(  Q1: **Interview Question  (${difficulty} Difficulty):**  
* ) just ask the question directly.
    `;

    const aiRes = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [{ role: "user", content: prompt }],
    });

    const firstQuestion = aiRes.choices[0].message.content.trim();

    const interview = await InterviewAttempt.create({
      userId: req.user.id,
      title,
      difficulty,
      questions: [{ question: firstQuestion, answer: "" }],
      answers: [],
      currentIndex: 0,
    });

    res.json({
      interviewId: interview._id,
      question: firstQuestion,
    });
  } catch (error) {
    console.error("START_INTERVIEW_ERROR =>", error);
    res.status(500).json({ error: "Failed to start interview" });
  }
};

export const nextQuestion = async (req, res) => {
  try {
    const { interviewId, answer } = req.body;

    if (!interviewId || !answer) {
      return res.status(400).json({
        error: "interviewId and answer are required",
      });
    }

    const interview = await InterviewAttempt.findById(interviewId);
    if (!interview)
      return res.status(404).json({ error: "Interview not found" });

    const idx = interview.currentIndex;

    interview.questions[idx].answer = answer;
    interview.answers[idx] = answer;

    if (interview.questions.length >= 10) {
      await interview.save();
      return res.json({
        end: true,
        message: "Interview completed — call /complete now.",
      });
    }

    const history = interview.questions
      .map((q, i) => `Q${i + 1}: ${q.question}\nA${i + 1}: ${q.answer}`)
      .join("\n");

    const prompt = `
      Continue the interview for role "${interview.title}".
      Difficulty: ${interview.difficulty}.

      Here is the conversation so far:

      ${history}

      Now generate the NEXT question.
      Ask only one question.
      Make it slightly harder than the previous one.
    `;

    const aiRes = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [{ role: "user", content: prompt }],
    });

    const nextQ = aiRes.choices[0].message.content.trim();

    interview.questions.push({ question: nextQ, answer: "" });
    interview.currentIndex += 1;

    await interview.save();

    res.json({
      nextQuestion: nextQ,
      index: interview.currentIndex,
    });
  } catch (err) {
    console.error("NEXT_QUESTION_ERROR =>", err);
    res.status(500).json({ error: "Failed to generate next question" });
  }
};

export const completeInterview = async (req, res) => {
  try {
    const { interviewId } = req.body;

    const interview = await InterviewAttempt.findById(interviewId);
    if (!interview)
      return res.status(404).json({ error: "Interview not found" });

    const history = interview.questions.map((q, i) => ({
      question: q.question,
      answer: interview.answers[i] || "",
    }));

    const prompt = `
Return ONLY valid JSON.

Analyze the following interview:

${JSON.stringify(history)}

Return exactly: 
{
  "strengths": "The user Strengths here",
  "weaknesses": "the user Weaknesses here",
  "improvement": "The improvement areas here",
  "score": the overall score out of 10 as a number
}
    `;

    const ai = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      messages: [{ role: "user", content: prompt }],
    });

    const output = ai.choices[0].message.content.trim();
    const first = output.indexOf("{");
    const last = output.lastIndexOf("}");

    const evaluation = JSON.parse(output.substring(first, last + 1));

    interview.evaluation = evaluation;
    await interview.save();

    res.json({ evaluation });
  } catch (err) {
    console.error("COMPLETE_INTERVIEW_ERROR =>", err);
    res.status(500).json({ error: "Failed to complete interview" });
  }
};

export const myInterviews = async (req, res) => {
  try {
    const interviews = await InterviewAttempt.find({
      userId: req.user.id,
    }).sort({ createdAt: -1 });

    res.json({ interviews });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch history" });
  }
};
