import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Dashboard", icon: "🏠", end: true },
  { to: "/products", label: "Products", icon: "🧴" },
  { to: "/categories", label: "Categories", icon: "🗂️" },
  { to: "/settings", label: "Store Settings", icon: "⚙️" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Daily <span>Dew</span>
        <div className="sidebar-subtitle">Store Manager</div>
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            <span className="icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-user">👋 {user?.username || "Admin"}</div>
        <button className="btn btn-ghost" onClick={logout}>Log out</button>
      </div>
    </aside>
  );
}
