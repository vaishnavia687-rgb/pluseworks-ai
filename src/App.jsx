
import { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate
} from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import AIChat from "./pages/AIChat";

import SystemBanner from "./components/SystemBanner";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import SocketConnection from "./components/SocketConnection";


import Tasks from "./pages/Tasks";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import { apiRequest } from "./services/api";
import ActivityFeed from "./components/ActivityFeed";
import "./App.css";
import WorkspacePanel from "./components/WorkspacePanel";
function DashboardApp() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Build Dashboard",
      description: "Create PulseWorks AI dashboard",
      priority: "High",
      status: "In Progress",
      dueDate: "2026-11-30"
    },
    {
      id: 2,
      title: "Create Login Page",
      description: "Design a secure login interface",
      priority: "Medium",
      status: "Pending",
      dueDate: "2026-12-02"
    }
  ]);

  useEffect(() => {
    async function checkLogin() {
      try {
        const response = await apiRequest("/auth/me");
        setUser(response.data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    }

    checkLogin();
  }, []);

  function addTask(newTask) {
    setTasks((previousTasks) => [
      ...previousTasks,
      {
        ...newTask,
        id: Date.now()
      }
    ]);
  }

  async function handleLogout() {
    try {
      await apiRequest("/auth/logout", {
        method: "POST"
      });
    } catch (error) {
      console.error("Logout failed:", error.message);
    } finally {
      setUser(null);
      navigate("/login");
    }
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <Login
            onLogin={(userData) => {
              setUser(userData);
              navigate("/tasks");
            }}
          />
        }
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/*"
        element={
          loadingAuth ? (
            <h2>Checking authentication...</h2>
          ) : user ? (
            <div className="app">
              <SystemBanner />
              <Navbar />

              <div className="dashboard-layout">
                <Sidebar />

                <main className="main-content">
                  <p>
                    Welcome, {user.name} ({user.role})
                  </p>

                  <SocketConnection />

                  <ActivityFeed />
                  <WorkspacePanel />
                  <button onClick={handleLogout}>
                    Logout
                  </button>

                  <Routes>
                    <Route
                      path="/"
                      element={<Navigate to="/tasks" replace />}
                    />

                    <Route
                      path="/tasks"
                      element={
                        <Tasks
                          tasks={tasks}
                          onAddTask={addTask}
                        />
                      }
                    />

                    <Route
                      path="/analytics"
                      element={<Analytics tasks={tasks} />}
                    />

                    <Route
                      path="/settings"
                      element={<Settings />}
                    />

                    <Route
                      path="/ai-chat"
                      element={<AIChat />}
                    />

                    <Route
                      path="*"
                      element={<Navigate to="/tasks" replace />}
                    />
                  </Routes>
                </main>
              </div>
            </div>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <DashboardApp />
    </BrowserRouter>
  );
}

export default App;
