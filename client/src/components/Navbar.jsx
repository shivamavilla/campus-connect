import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx'; // ✅ Correct usage of Auth context

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, login, logout } = useAuth(); // ✅ We use login here to rehydrate
  const navigate = useNavigate();

  // 🔁 Sync user from localStorage on mount or refresh
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser && !user) {
      login(JSON.parse(storedUser));
    }
  }, [user, login]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 w-full bg-white shadow-md z-50">
      <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto">
        <Link to="/" className="text-xl font-bold text-blue-600">CampusConnect</Link>

        <ul className="hidden md:flex gap-6 items-center">
          <li><Link to="/">Home</Link></li>
          <li><Link to="/feed">Feed</Link></li>
          <li><Link to="/admin">Admin</Link></li>

          {!user ? (
            <>
              <li><Link to="/login" className="text-blue-600 font-medium">Login</Link></li>
              <li><Link to="/signup" className="text-blue-600 border border-blue-600 px-3 py-1 rounded hover:bg-blue-50">Sign Up</Link></li>
            </>
          ) : (
            <>
              <li className="text-sm text-gray-700">👋 {user.name}</li>
              <li>
                <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Logout</button>
              </li>
            </>
          )}
        </ul>

        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden text-2xl">
          {menuOpen ? '✖' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white shadow-md">
          <ul className="flex flex-col gap-4 p-4">
            <li><Link to="/" onClick={closeMenu}>Home</Link></li>
            <li><Link to="/feed" onClick={closeMenu}>Feed</Link></li>
            <li><Link to="/admin" onClick={closeMenu}>Admin</Link></li>

            {!user ? (
              <>
                <li><Link to="/login" onClick={closeMenu}>Login</Link></li>
                <li><Link to="/signup" onClick={closeMenu}>Sign Up</Link></li>
              </>
            ) : (
              <>
                <li className="text-sm text-gray-700">👋 {user.name}</li>
                <li>
                  <button
                    onClick={() => {
                      handleLogout();
                      closeMenu();
                    }}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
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
