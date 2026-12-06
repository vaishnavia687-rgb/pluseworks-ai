
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import socket from "../socket";
import "./ActivityFeed.css";

function ActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await apiRequest("/activities");
        setActivities(response.data || []);
      } catch (error) {
        console.error("Activity fetch error:", error.message);
      } finally {
        setLoading(false);
      }
    };

    // Fetch activities and handle errors inside fetchActivities
    void fetchActivities();

    const handleNewActivity = (activity) => {
      setActivities((previous) => [
        activity,
        ...previous.filter((item) => item._id !== activity._id)
      ]);
    };

    socket.on("activity:new", handleNewActivity);

    return () => {
      socket.off("activity:new", handleNewActivity);
    };
  }, []);

  return (
    <div className="activity-feed">
      <h2>Recent Activity</h2>

      {loading ? (
        <p className="activity-empty">Loading activities...</p>
      ) : activities.length === 0 ? (
        <p className="activity-empty">No activities yet.</p>
      ) : (
        <div className="activity-list">
          {activities.map((activity) => (
            <div className="activity-item" key={activity._id}>
              <p>{activity.message}</p>
              <small>
                {new Date(activity.createdAt).toLocaleString()}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ActivityFeed;
