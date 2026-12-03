
import { Bell, Search, User, MessageCircle } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">

      <Link to="/tasks" className="navbar-brand">
        <h2>PulseWorks AI</h2>
      </Link>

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

      <div className="nav-profile">
        <Bell size={20} />
        <User size={22} />
        <span>Admin</span>
      </div>

    </nav>
  );
}

export default Navbar;
