
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import WorkspaceChat from "./WorkspaceChat";

function WorkspacePanel() {
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceName, setWorkspaceName] = useState("");
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchWorkspaces = async () => {
      try {
        const response = await apiRequest("/workspaces");

        if (active) {
          setWorkspaces(response.data || []);
        }
      } catch (error) {
        console.error("Workspace fetch error:", error.message);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    // Fetch workspaces with error handling
    void fetchWorkspaces();

    return () => {
      active = false;
    };
  }, []);

  const createWorkspace = async (e) => {
    e.preventDefault();

    if (!workspaceName.trim()) return;

    try {
      const response = await apiRequest("/workspaces", {
        method: "POST",
        body: JSON.stringify({
          name: workspaceName.trim()
        })
      });

      const newWorkspace = response.data;

      setWorkspaces((previous) => [
        newWorkspace,
        ...previous
      ]);

      setSelectedWorkspace(newWorkspace);
      setWorkspaceName("");
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) {
    return <p>Loading workspaces...</p>;
  }

  return (
    <div>
      <h2>My Workspaces</h2>

      <form onSubmit={createWorkspace}>
        <input
          type="text"
          placeholder="Enter workspace name"
          value={workspaceName}
          onChange={(e) => setWorkspaceName(e.target.value)}
        />

        <button
          type="submit"
          disabled={!workspaceName.trim()}
        >
          Create Workspace
        </button>
      </form>

      <div>
        {workspaces.map((workspace) => (
          <button
            key={workspace._id}
            onClick={() => setSelectedWorkspace(workspace)}
          >
            {workspace.name}
          </button>
        ))}
      </div>

      {selectedWorkspace && (
        <WorkspaceChat
          workspaceId={selectedWorkspace._id}
        />
      )}
    </div>
  );
}

export default WorkspacePanel;
