import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import Logo from "../assets/campusconnect_logo.png";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, login, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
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
    <nav className={`fixed top-0 left-0 right-0 z-40 shadow-md transition-colors ${isDark ? 'border-b border-gray-800' : 'bg-white'}`} style={{ backgroundColor: isDark ? '#000000' : 'white' }}>
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        
        {/* LEFT SECTION — LOGO + NAME */}
        <Link to="/" className="flex items-center gap-4">
          <div className="h-20 w-20 object-contain rounded-full">
            <img
              src={Logo}
              alt="Campus Connect Logo"
              className="h-16 w-16 object-contain rounded-full"
            />
          </div>
          <span className={`text-2xl font-semibold tracking-tight ${isDark ? 'text-white' : 'text-slate-800'}`}>
            CampusConnect
          </span>
        </Link>

        {/* CENTER NAV LINKS */}
        <ul className={`hidden md:flex items-center gap-10 text-base font-medium ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
          <li>
            <Link to="/" className={`transition ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'}`}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/feed" className={`transition ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'}`}>
              Feed
            </Link>
          </li>
          <li>
            <Link to="/admin" className={`transition ${isDark ? 'hover:text-blue-400' : 'hover:text-blue-600'}`}>
              Admin
            </Link>
          </li>
        </ul>

        {/* RIGHT SECTION */}
        <div className="hidden md:flex items-center gap-6">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full transition ${isDark ? 'bg-gray-900 hover:bg-gray-800 text-yellow-400' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'}`}
            style={{ backgroundColor: isDark ? '#111111' : undefined }}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? '☀️' : '🌙'}
          </button>

          {!user ? (
            <>
              <Link
                to="/login"
                className={`text-base font-medium transition ${isDark ? 'text-gray-300 hover:text-blue-400' : 'text-slate-600 hover:text-blue-600'}`}
              >
                Login
              </Link>

              <Link
                to="/signup"
                className={`font-semibold px-6 py-2 rounded-full shadow-md transition text-base ${isDark ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                Login / Sign Up
              </Link>
            </>
          ) : (
            <>
              <span className={isDark ? 'text-gray-300' : 'text-slate-700'}>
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

        {/* MOBILE MENU ICON + THEME TOGGLE */}
        <div className="md:hidden flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className={`p-2 rounded-full transition ${isDark ? 'text-yellow-400' : 'bg-gray-200 text-gray-800'}`}
            style={{ backgroundColor: isDark ? '#111111' : undefined }}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`text-3xl ${isDark ? 'text-gray-300' : 'text-slate-700'}`}
          >
            {menuOpen ? "✖" : "☰"}
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className={`md:hidden shadow-lg border-t transition-colors ${isDark ? 'border-gray-800' : 'border-slate-200'}`} style={{ backgroundColor: isDark ? '#000000' : 'white' }}>
          <ul className={`flex flex-col gap-4 p-6 text-base font-medium ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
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
                    className="bg-blue-600 text-white font-semibold px-5 py-2 rounded-full w-full text-center shadow hover:bg-blue-700 transition inline-block"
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
