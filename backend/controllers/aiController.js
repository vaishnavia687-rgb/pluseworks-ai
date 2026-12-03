
const openrouter = require("../config/openrouter");

// ========================================
// 1. AI TASK SUMMARIZER
// ========================================

const summarizeTask = async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required"
      });
    }

    if (!process.env.OPENROUTER_API_KEY || !process.env.OPENROUTER_MODEL) {
      return res.status(500).json({
        success: false,
        message: "AI service is not configured"
      });
    }

    const completion = await openrouter.chat.completions.create({
      model: process.env.OPENROUTER_MODEL,
      messages: [
        {
          role: "system",
          content: "You are a task management assistant. Summarize tasks in 3 to 5 clear bullet points."
        },
        {
          role: "user",
          content: `Summarize this task:
          Title: ${title}
          Description: ${description || "Not provided"}
          Priority: ${priority || "Not specified"}
          Status: ${status || "Not specified"}
          Due Date: ${dueDate || "Not specified"}`
        }
      ],
      temperature: 0.4,
      max_tokens: 250
    });

    const summary = completion.choices?.[0]?.message?.content;

    if (!summary) {
      return res.status(502).json({
        success: false,
        message: "AI returned an empty summary"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Summary generated successfully",
      data: { summary }
    });

  } catch (error) {
    console.error("AI Summarizer Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate task summary"
    });
  }
};


// ========================================
// 2. AI CHAT ASSISTANT
// ========================================

const chatWithAI = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message"
      });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat history"
      });
    }

    if (!process.env.OPENROUTER_API_KEY || !process.env.OPENROUTER_MODEL) {
      console.error("OpenRouter configuration is missing");

      return res.status(500).json({
        success: false,
        message: "AI service is not configured"
      });
    }

    const safeHistory = history
      .filter(item =>
        item &&
        ["user", "assistant"].includes(item.role) &&
        typeof item.content === "string"
      )
      .slice(-10)
      .map(item => ({
        role: item.role,
        content: item.content.slice(0, 4000)
      }));

    const completion = await openrouter.chat.completions.create({
      model: process.env.OPENROUTER_MODEL,
      messages: [
        {
          role: "system",
          content: "You are PulseWorks AI, a helpful workspace assistant. Explain concepts clearly and simply. Help with productivity, task management, programming, databases and learning."
        },
        ...safeHistory,
        {
          role: "user",
          content: message.trim().slice(0, 4000)
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    const reply = completion.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: "AI returned an empty response"
      });
    }

    return res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      data: { reply }
    });

  } catch (error) {
    console.error("AI Chat Error:", error);
    console.error("OpenRouter Status:", error.status);
    console.error("OpenRouter Details:", error.error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI response"
    });
  }
};


// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {
  summarizeTask,
  chatWithAI
};
