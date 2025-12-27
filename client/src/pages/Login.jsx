import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import campusLogo from '../assets/campusconnect_logo.png';
import toast from 'react-hot-toast';

function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const endpoint = isAdmin ? '/api/auth/admin-login' : '/api/auth/login';
      const res = await axios.post(`http://localhost:5050${endpoint}`, form);

      // Save token + user
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      login(res.data.user);
      
      if (isAdmin) {
        toast.success('✅ Admin login successful!');
        navigate('/admin');
      } else {
        toast.success('✅ Login successful!');
        navigate('/feed');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Invalid email or password.';
      setError(errorMsg);
      toast.error(`❌ ${errorMsg}`);
      console.error('Login error:', err);
    }
  };

  return (
    <div className={`min-h-screen flex transition-colors ${isDark ? 'bg-black' : 'bg-gradient-to-br from-blue-500 via-blue-600 to-purple-700'} px-4`}>

      {/* LEFT SIDE — IMAGE */}
      <div className="hidden md:flex flex-1 items-center justify-center">
        <img
          src={campusLogo}
          alt="CampusConnect Logo"
          className="w-96 h-96 object-contain rounded-full drop-shadow-2xl"
        />
      </div>

      {/* RIGHT SIDE — LOGIN CARD */}
      <div className="flex-1 flex items-center justify-center">
        <div className={`w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden transition-colors ${isDark ? 'bg-[#111111]' : 'bg-white/90 backdrop-blur-xl'}`}>

          {/* Header */}
          <div className={`h-28 flex items-center px-8 transition-colors ${isDark ? 'bg-[#1a1a1a]' : 'bg-gradient-to-r from-white/60 to-white/20'}`}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-md">
                CC
              </div>
              <span className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                CampusConnect
              </span>
            </div>
          </div>

          {/* Form Section */}
          <div className="px-8 pb-8 pt-6">
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Welcome Back</h2>
            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Login to your account</p>

            {/* Admin Toggle */}
            <div className={`flex items-center gap-3 my-4 p-3 rounded-lg transition-colors ${isDark ? 'bg-[#1a1a1a]' : 'bg-blue-50'}`}>
              <input
                type="checkbox"
                id="adminToggle"
                checked={isAdmin}
                onChange={(e) => setIsAdmin(e.target.checked)}
                className="h-4 w-4 text-blue-600 cursor-pointer"
              />
              <label htmlFor="adminToggle" className={`text-sm font-medium cursor-pointer ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Login as Admin
              </label>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-6">

              {error && (
                <div className={`text-sm rounded-xl px-3 py-2 border ${isDark ? 'text-red-400 bg-red-900/20 border-red-700' : 'text-red-600 bg-red-50 border-red-200'}`}>
                  {error}
                </div>
              )}

              {/* Email */}
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-blue-500 text-lg">
                  📧
                </span>
                <input
                  type="email"
                  placeholder="Email"
                  required
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`w-full pl-10 pr-3 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 shadow-sm transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'border-gray-200'}`}
                />
              </div>

              {/* Password */}
              <div className="relative">
                <span className="absolute inset-y-0 left-3 flex items-center text-blue-500 text-lg">
                  🔒
                </span>
                <input
                  type="password"
                  placeholder="Password"
                  required
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={`w-full pl-10 pr-3 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm placeholder-gray-400 shadow-sm transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'border-gray-200'}`}
                />
              </div>

              {/* Login Button */}
              <button
                className={`w-full text-white py-3 rounded-full text-sm font-semibold shadow-md transition-transform hover:-translate-y-0.5 ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {isAdmin ? '🔐 Admin Login' : 'Login'}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center my-5">
              <div className={`flex-1 h-px ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />
              <span className={`text-xs px-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>or continue with</span>
              <div className={`flex-1 h-px ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />
            </div>

            {/* Social Buttons */}
            <div className="flex justify-center gap-4">
              <button className={`h-10 w-10 rounded-full border flex items-center justify-center text-xl transition-colors ${isDark ? 'border-gray-700 bg-[#1a1a1a] text-white' : 'border-gray-200 bg-white'}`}>
                G
              </button>
              <button className={`h-10 w-10 rounded-full border flex items-center justify-center text-xl transition-colors ${isDark ? 'border-gray-700 bg-[#1a1a1a] text-white' : 'border-gray-200 bg-white'}`}>
                f
              </button>
              <button className={`h-10 w-10 rounded-full border flex items-center justify-center text-xl transition-colors ${isDark ? 'border-gray-700 bg-[#1a1a1a]' : 'border-gray-200 bg-white'}`}>
              </button>
            </div>

            {/* Signup Redirect */}
            <p className={`mt-6 text-center text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Don't have an account?{" "}
              <Link to="/signup" className={`font-medium underline ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}>
                Create account
              </Link>
            </p>
          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;
