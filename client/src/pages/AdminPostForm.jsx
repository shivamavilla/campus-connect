import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import toast from 'react-hot-toast';

function AdminForm() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get token from localStorage
    const token = localStorage.getItem('token');

    // Check if user exists and is admin
    if (!user) {
      toast.error('❌ Please log in first');
      navigate('/login');
      return;
    }

    if (user.role !== 'admin') {
      toast.error('❌ Only admins can create events');
      navigate('/');
      return;
    }

    if (!token) {
      toast.error('❌ Admin token required');
      navigate('/login');
      return;
    }

    setIsAuthorized(true);
    setLoading(false);
  }, [user, navigate]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    image: null
  });
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({ ...prev, image: file }));

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
      toast.error('❌ Admin token expired. Please log in again.');
      navigate('/login');
      return;
    }

    const payload = new FormData();
    payload.append('title', formData.title);
    payload.append('description', formData.description);
    payload.append('location', formData.location);
    if (formData.image) payload.append('image', formData.image);

    const toastId = toast.loading('Posting...');
    try {
      await axios.post('http://localhost:5050/api/events', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      toast.success('🎉 Event Posted Successfully!', { id: toastId });
      setFormData({ title: '', description: '', location: '', image: null });
      setPreview(null);
    } catch (err) {
      if (err.response?.status === 403) {
        toast.error('❌ Admin access required.', { id: toastId });
        navigate('/');
      } else {
        toast.error('❌ Failed to post event.', { id: toastId });
      }
      console.error('Error posting event:', err);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 transition-colors ${isDark ? 'bg-black' : 'bg-gray-100'}`}>
        <div className="text-center">
          <div className="text-4xl mb-4">⏳</div>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-6 transition-colors ${isDark ? 'bg-black' : 'bg-gray-100'}`}>
        <div className="text-center">
          <div className="text-4xl mb-4">🚫</div>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 transition-colors ${isDark ? 'bg-black' : 'bg-gray-100'}`}>
      <div className={`rounded-2xl shadow-xl w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 overflow-hidden transition-colors ${isDark ? 'bg-[#111111] border border-gray-800' : 'bg-white'}`}>

        {/* LEFT: IMAGE UPLOAD */}
        <div className={`p-6 ${isDark ? 'border-r border-gray-800' : 'border-r'}`}>
          <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>Event Image</h3>

          <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl h-64 cursor-pointer transition ${isDark ? 'border-gray-700 hover:border-blue-400' : 'border-gray-300 hover:border-blue-500'}`}>
            {preview ? (
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <>
                <span className="text-4xl">📷</span>
                <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Click to upload image
                </p>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* RIGHT: FORM */}
        <div className="p-6">
          <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Create New Event</h2>
          <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>👤 Admin Panel</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'border-gray-300'}`}
                required
              />
            </div>

            <div>
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className={`w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'border-gray-300'}`}
                required
              />
            </div>

            <div>
              <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className={`w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'border-gray-300'}`}
              />
            </div>

            <button
              type="submit"
              className={`w-full text-white py-2 rounded-lg font-semibold transition ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              🚀 Publish Event
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AdminForm;
