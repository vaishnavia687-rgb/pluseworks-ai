
import { Search, User, MessageCircle } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import NotificationBell from "./NotificationBell";

function Navbar() {
  return (
    <nav className="navbar">

      {/* BRAND */}
      <Link to="/tasks" className="navbar-brand">
        <h2>PulseWorks AI</h2>
      </Link>

      {/* SEARCH */}
      <div className="nav-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search tasks..."
        />
      </div>

      {/* AI CHAT NAVIGATION */}
      <NavLink
        to="/ai-chat"
        className={({ isActive }) =>
          `ai-chat-nav-link ${isActive ? "active" : ""}`
        }
      >
        <MessageCircle size={19} />
        <span>AI Chat</span>
      </NavLink>

      {/* NOTIFICATIONS AND PROFILE */}
      <div className="nav-profile">
        <NotificationBell />

        <User size={22} />
        <span>Admin</span>
      </div>

    </nav>
  );
}

export default Navbar;
