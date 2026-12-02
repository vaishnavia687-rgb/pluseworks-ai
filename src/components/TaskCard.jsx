
import { useState } from "react";

function TaskCard({ task, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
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

          <div className="task-footer">
            <span>Status: {task.status}</span>
            <span>
              Due: {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>

          <div className="task-actions">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              disabled={loading}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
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
