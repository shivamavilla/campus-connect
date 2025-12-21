import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

import Logo from "../assets/campusconnect_logo.png";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, login, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser && !user) {
      login(JSON.parse(storedUser));
    }
  }, [user, login]);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        
        {/* LEFT SECTION — LOGO + NAME */}
        <Link to="/" className="flex items-center gap-4">
        <div className="h-20 w-20 object-contain">
  <img
    src={Logo}
    alt="Campus Connect Logo"
    className="h-16 w-16 object-contain"
  />
</div>


          <span className="text-2xl font-semibold text-slate-800 tracking-tight">
            CampusConnect
          </span>
        </Link>

        {/* CENTER NAV LINKS */}
        <ul className="hidden md:flex items-center gap-10 text-base font-medium text-slate-600">
          <li>
            <Link to="/" className="hover:text-blue-600 transition">
              Home
            </Link>
          </li>
          <li>
            <Link to="/feed" className="hover:text-blue-600 transition">
              Feed
            </Link>
          </li>
          <li>
            <Link to="/admin" className="hover:text-blue-600 transition">
              Admin
            </Link>
          </li>
        </ul>

        {/* RIGHT SECTION */}
        <div className="hidden md:flex items-center gap-6">
          {!user ? (
            <>
              <Link
                to="/login"
                className="text-base font-medium text-slate-600 hover:text-blue-600 transition"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="bg-blue-600 text-white font-semibold px-6 py-2 rounded-full shadow-md hover:bg-blue-700 transition text-base"
              >
                Login / Sign Up
              </Link>
            </>
          ) : (
            <>
              <span className="text-slate-700">
                👋 <span className="font-medium">{user.name}</span>
              </span>

              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-5 py-2 rounded-full shadow hover:bg-red-600 transition text-sm font-medium"
              >
                Logout
              </button>
            </>
          )}
        </div>

        {/* MOBILE MENU ICON */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-3xl text-slate-700"
        >
          {menuOpen ? "✖" : "☰"}
        </button>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="md:hidden bg-white shadow-lg border-t border-slate-200">
          <ul className="flex flex-col gap-4 p-6 text-base font-medium text-slate-700">
            <li>
              <Link to="/" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/feed" onClick={() => setMenuOpen(false)}>
                Feed
              </Link>
            </li>
            <li>
              <Link to="/admin" onClick={() => setMenuOpen(false)}>
                Admin
              </Link>
            </li>

            {!user ? (
              <>
                <li>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="text-blue-600 font-semibold"
                  >
                    Login
                  </Link>
                </li>

                <li>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="bg-blue-600 text-white font-semibold px-5 py-2 rounded-full w-full text-center shadow hover:bg-blue-700 transition"
                  >
                    Sign Up
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  👋 <span className="font-medium">{user.name}</span>
                </li>

                <li>
                  <button
                    onClick={handleLogout}
                    className="bg-red-500 text-white px-5 py-2 rounded-full w-full shadow hover:bg-red-600 transition"
                  >
                    Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
