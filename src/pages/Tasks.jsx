
import { useState, useEffect } from "react";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import { apiRequest } from "../services/api";

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch personal tasks
  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        setError("");

        const response = await apiRequest("/tasks");
        setTasks(response.data || []);
      } catch (err) {
        setError(err.message || "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    }

    fetchTasks();
  }, []);

  // Create task
  async function handleAddTask(newTask) {
    const response = await apiRequest("/tasks", {
      method: "POST",
      body: JSON.stringify(newTask)
    });

    setTasks((previous) => [
      response.data,
      ...previous
    ]);
  }

  // Update task
  async function handleUpdateTask(taskId, updatedData) {
    const response = await apiRequest(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(updatedData)
    });

    const updatedTask = response.data;

    setTasks((previous) =>
      previous.map((task) =>
        task._id === taskId ? updatedTask : task
      )
    );
  }

  // Delete task
  async function handleDeleteTask(taskId) {
    await apiRequest(`/tasks/${taskId}`, {
      method: "DELETE"
    });

    setTasks((previous) =>
      previous.filter((task) => task._id !== taskId)
    );
  }

  async function handleAttachmentUpdate(taskId, attachment) {
    const response = await apiRequest(`/tasks/${taskId}/attachment`, {
      method: "POST",
      body: attachment
    });

    setTasks((previous) =>
      previous.map((task) =>
        task._id === taskId ? response.data : task
      )
    );
  }

  return (
    <div>
      <h1>Tasks</h1>
      <p>Manage and track your workspace tasks.</p>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <h2>
            {tasks.filter(t => t.status === "In Progress").length}
          </h2>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <h2>
            {tasks.filter(t => t.status === "Completed").length}
          </h2>
        </div>
      </div>

      <TaskForm onAddTask={handleAddTask} />

      <h2>My Tasks</h2>

      {loading && <p>Loading tasks...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && tasks.length === 0 && (
        <p>No tasks found. Create your first task!</p>
      )}

      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onUpdate={handleUpdateTask}
            onDelete={handleDeleteTask}
            onAttachmentUpdate={handleAttachmentUpdate}
          />
        ))}
      </div>
    </div>
  );
}

export default Tasks;
