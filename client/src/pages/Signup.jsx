import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import logo from "../assets/campusconnect_logo.png";
import toast from 'react-hot-toast';

function Signup() {
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [isAdminSignup, setIsAdminSignup] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isDark } = useTheme();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const endpoint = isAdminSignup 
        ? "http://localhost:5050/api/auth/admin-signup" 
        : "http://localhost:5050/api/auth/signup";

      const res = await axios.post(endpoint, form);

      // Save token + user
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      // Update auth context
      login(res.data.user);

      if (isAdminSignup) {
        toast.success('✅ Admin account created successfully!');
        navigate("/admin");
      } else {
        toast.success('✅ Signup successful!');
        navigate("/feed");
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Signup failed";
      setError(errorMsg);
      toast.error(`❌ ${errorMsg}`);
      console.error('Signup error:', err);
    }
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center px-6 transition-colors ${isDark ? 'bg-black' : 'bg-gradient-to-br from-blue-500 via-blue-600 to-purple-700'}`}>
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 items-center gap-10">

        {/* LEFT SIDE LOGO */}
        <div className="hidden md:flex flex-1 items-center justify-center">
          <img
            src={logo}
            alt="CampusConnect Logo"
            className="w-96 h-96 object-contain rounded-full drop-shadow-2xl"
          />
        </div>

        {/* RIGHT SIDE SIGNUP CARD */}
        <div className={`rounded-3xl shadow-xl p-10 w-full transition-colors ${isDark ? 'bg-[#111111]' : 'bg-white/90 backdrop-blur-xl'}`}>

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 bg-blue-600 text-white flex items-center justify-center rounded-full font-bold">
              CC
            </div>
            <h1 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              CampusConnect
            </h1>
          </div>

          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Create Account</h2>
          <p className={`text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Join your campus community
          </p>

          {/* ADMIN TOGGLE */}
          <div className={`flex items-center gap-3 mb-6 p-3 rounded-lg border transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700' : 'bg-blue-50 border-blue-200'}`}>
            <input
              type="checkbox"
              id="adminToggle"
              checked={isAdminSignup}
              onChange={(e) => setIsAdminSignup(e.target.checked)}
              className="h-4 w-4 text-blue-600 cursor-pointer"
            />
            <label htmlFor="adminToggle" className={`text-sm font-medium cursor-pointer ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Sign up as Admin
            </label>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {error && (
              <div className={`border p-3 rounded-lg text-sm ${isDark ? 'text-red-400 bg-red-900/20 border-red-700' : 'text-red-600 bg-red-50 border-red-200'}`}>
                {error}
              </div>
            )}

            {/* Full Name */}
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
              className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white placeholder-gray-500' : 'border-gray-300'}`}
            />

            {/* Username */}
            <input
              type="text"
              name="username"
              placeholder="Username (e.g. john.doe)"
              value={form.username}
              onChange={handleChange}
              required
              className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white placeholder-gray-500' : 'border-gray-300'}`}
            />

            {/* Email */}
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white placeholder-gray-500' : 'border-gray-300'}`}
            />

            {/* Password */}
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className={`w-full py-3 px-4 rounded-xl border shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white placeholder-gray-500' : 'border-gray-300'}`}
            />

            {/* Info Text */}
            <p className={`text-xs p-3 rounded-lg ${isDark ? 'bg-[#1a1a1a] text-gray-300' : 'bg-gray-50 text-gray-600'}`}>
              {isAdminSignup 
                ? "🔐 Admin accounts can create and manage events"
                : "👤 Regular accounts can view, like, and comment on events"}
            </p>

            {/* Terms */}
            <div className={`flex items-start gap-2 text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              <input type="checkbox" required className="mt-1 h-4 w-4" />
              <span>
                I agree to the{" "}
                <span className={`underline cursor-pointer ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className={`underline cursor-pointer ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  Privacy Policy
                </span>.
              </span>
            </div>

            {/* Submit */}
            <button className={`w-full text-white py-3 rounded-full font-semibold shadow-md transition text-sm ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
              {isAdminSignup ? "🔐 Sign Up as Admin" : "Sign Up"}
            </button>
          </form>

          {/* Login link */}
          <p className={`text-center text-sm mt-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Already have an account?{" "}
            <Link to="/login" className={`font-medium underline ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}>
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
