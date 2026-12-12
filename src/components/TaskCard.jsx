
import { useState } from "react";
import { apiRequest } from "../services/api";
import "./TaskCard.css";
function TaskCard({ task, onUpdate, onDelete, onAttachmentUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [summary, setSummary] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate
      ? new Date(task.dueDate).toISOString().split("T")[0]
      : ""
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSave(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await onUpdate(task._id, formData);
      setIsEditing(false);
    } catch (err) {
      setError(err.message || "Failed to update task");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");

      await onDelete(task._id);
    } catch (err) {
      setError(err.message || "Failed to delete task");
      setLoading(false);
    }
  }

  // AI TASK SUMMARIZER
  async function handleSummarize() {
    try {
      setIsSummarizing(true);
      setError("");
      setSummary("");

      const response = await apiRequest("/ai/summarize", {
        method: "POST",
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate
        })
      });

      setSummary(response.data.summary);
    } catch (err) {
      setError(err.message || "Failed to generate AI summary");
    } finally {
      setIsSummarizing(false);
    }
  }

  async function handleAttachmentChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const attachment = new FormData();
    attachment.append("attachment", file);

    try {
      setIsUploadingAttachment(true);
      setError("");
      setAnswer("");
      setSources([]);
      await onAttachmentUpdate(task._id, attachment);
    } catch (err) {
      setError(err.message || "Failed to upload attachment");
    } finally {
      setIsUploadingAttachment(false);
      event.target.value = "";
    }
  }

  async function handleAskQuestion(event) {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isAsking) return;

    try {
      setIsAsking(true);
      setError("");
      setAnswer("");
      setSources([]);

      const response = await apiRequest(
        `/ai/attachments/${task._id}/ask`,
        {
          method: "POST",
          body: JSON.stringify({ question: trimmedQuestion })
        }
      );

      setAnswer(response.data.answer);
      setSources(response.data.sources || []);
    } catch (err) {
      setError(err.message || "Failed to answer question");
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <div className="task-card">
      {isEditing ? (
        <form onSubmit={handleSave}>
          <h3>Edit Task</h3>

          <label>Task Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
          />

          <label>Priority</label>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <label>Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option>Pending</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>

          <label>Due Date</label>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => setIsEditing(false)}
            disabled={loading}
          >
            Cancel
          </button>
        </form>
      ) : (
        <>
          <div className="task-header">
            <h3>{task.title}</h3>

            <span className={`priority ${task.priority.toLowerCase()}`}>
              {task.priority}
            </span>
          </div>

          <p>{task.description}</p>

          <section className="task-attachment">
            <label className="task-attachment-upload">
              {isUploadingAttachment ? "Uploading..." : "Attach a file"}
              <input
                type="file"
                accept="image/*,.pdf,.docx,.txt,.md"
                onChange={handleAttachmentChange}
                disabled={isUploadingAttachment || isAsking || loading}
              />
            </label>

            {task.attachmentUrl && (
              <a
                href={task.attachmentUrl}
                target="_blank"
                rel="noreferrer"
              >
                {task.attachmentName || "View attachment"}
              </a>
            )}
          </section>

          {task.attachmentDocumentId && (
            <section className="task-document-qa">
              <h4>Ask questions about this document</h4>
              <form onSubmit={handleAskQuestion}>
                <input
                  type="text"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Ask something from the attachment..."
                  maxLength={2000}
                  disabled={isAsking || isUploadingAttachment || loading}
                  aria-label="Question about attachment"
                />
                <button
                  type="submit"
                  disabled={
                    isAsking ||
                    isUploadingAttachment ||
                    loading ||
                    !question.trim()
                  }
                >
                  {isAsking ? "Finding answer..." : "Ask"}
                </button>
              </form>

              {answer && (
                <div className="task-document-answer">
                  <p>{answer}</p>
                  {sources.length > 0 && (
                    <details>
                      <summary>Sources from {task.attachmentName}</summary>
                      <ul>
                        {sources.map((source) => (
                          <li key={source.reference}>
                            <strong>[{source.reference}]</strong>{" "}
                            Excerpt {source.excerpt}: {source.text}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              )}
            </section>
          )}

          <div className="task-footer">
            <span>Status: {task.status}</span>
            <span>
              Due: {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>

          {/* AI SUMMARY */}
          <div className="ai-summary-section">
            <button
              type="button"
              onClick={handleSummarize}
              disabled={
                isSummarizing ||
                isUploadingAttachment ||
                isAsking ||
                loading
              }
            >
              {isSummarizing ? "Generating Summary..." : "✨ AI Summarize"}
            </button>

            {summary && (
              <div className="ai-summary">
                <h4>AI Task Summary</h4>
                <p style={{ whiteSpace: "pre-line" }}>{summary}</p>
              </div>
            )}
          </div>

          <div className="task-actions">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={
                loading || isSummarizing || isUploadingAttachment || isAsking
              }
            >
              Edit
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={
                loading || isSummarizing || isUploadingAttachment || isAsking
              }
            >
              {loading ? "Please wait..." : "Delete"}
            </button>
          </div>
        </>
      )}

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default TaskCard;
