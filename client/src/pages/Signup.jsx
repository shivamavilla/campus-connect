import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/campusconnect_logo.png";
import toast from 'react-hot-toast';

function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [isAdminSignup, setIsAdminSignup] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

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
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-500 via-blue-600 to-purple-700 flex items-center justify-center px-6">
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
        <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl p-10 w-full">

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 bg-blue-600 text-white flex items-center justify-center rounded-full font-bold">
              CC
            </div>
            <h1 className="text-xl font-semibold text-gray-800">
              CampusConnect
            </h1>
          </div>

          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
          <p className="text-gray-500 text-sm mb-6">
            Join your campus community
          </p>

          {/* ADMIN TOGGLE */}
          <div className="flex items-center gap-3 mb-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <input
              type="checkbox"
              id="adminToggle"
              checked={isAdminSignup}
              onChange={(e) => setIsAdminSignup(e.target.checked)}
              className="h-4 w-4 text-blue-600 cursor-pointer"
            />
            <label htmlFor="adminToggle" className="text-sm font-medium text-gray-700 cursor-pointer">
              Sign up as Admin
            </label>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {error && (
              <div className="text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg text-sm">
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
              className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />

            {/* Email */}
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />

            {/* Password */}
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full py-3 px-4 rounded-xl border border-gray-300 shadow-sm focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />

            {/* Info Text */}
            <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg">
              {isAdminSignup 
                ? "🔐 Admin accounts can create and manage events"
                : "👤 Regular accounts can view, like, and comment on events"}
            </p>

            {/* Terms */}
            <div className="flex items-start gap-2 text-xs text-gray-500">
              <input type="checkbox" required className="mt-1 h-4 w-4" />
              <span>
                I agree to the{" "}
                <span className="text-blue-600 underline cursor-pointer">
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className="text-blue-600 underline cursor-pointer">
                  Privacy Policy
                </span>.
              </span>
            </div>

            {/* Submit */}
            <button className="w-full bg-blue-600 text-white py-3 rounded-full font-semibold shadow-md hover:bg-blue-700 transition text-sm">
              {isAdminSignup ? "🔐 Sign Up as Admin" : "Sign Up"}
            </button>
          </form>

          {/* Login link */}
          <p className="text-center text-sm text-gray-600 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 font-medium underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
