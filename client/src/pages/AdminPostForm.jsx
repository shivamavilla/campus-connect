import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5050';

function AdminForm() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingEventId, setEditingEventId] = useState(null);
  const [deletingEventId, setDeletingEventId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    image: null,
  });
  const [preview, setPreview] = useState(null);

  const resetForm = () => {
    setFormData({ title: '', description: '', location: '', image: null });
    setPreview(null);
    setEditingEventId(null);
  };

  const fetchEvents = async (token) => {
    try {
      const res = await axios.get(`${API_BASE}/api/events`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents(res.data);
    } catch (err) {
      toast.error('❌ Failed to load events');
      console.error('Error loading events:', err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!user) {
      toast.error('❌ Please log in first');
      navigate('/login');
      return;
    }

    if (user.role !== 'admin') {
      toast.error('❌ Only admins can manage events');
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
    fetchEvents(token);
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, image: file }));

    if (!file) {
      if (editingEventId) return;
      setPreview(null);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const startEdit = (event) => {
    setEditingEventId(event._id);
    setFormData({
      title: event.title || '',
      description: event.description || '',
      location: event.location || '',
      image: null,
    });
    setPreview(event.image ? `${API_BASE}${event.image}` : null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (eventId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('❌ Admin token expired. Please log in again.');
      navigate('/login');
      return;
    }

    const confirmed = window.confirm('Delete this event permanently?');
    if (!confirmed) return;

    setDeletingEventId(eventId);
    const toastId = toast.loading('Deleting event...');
    try {
      await axios.delete(`${API_BASE}/api/events/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEvents((prev) => prev.filter((event) => event._id !== eventId));
      if (editingEventId === eventId) resetForm();
      toast.success('🗑️ Event deleted', { id: toastId });
    } catch (err) {
      toast.error('❌ Failed to delete event', { id: toastId });
      console.error('Error deleting event:', err);
    } finally {
      setDeletingEventId(null);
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

    const isEditing = Boolean(editingEventId);
    const endpoint = isEditing
      ? `${API_BASE}/api/events/${editingEventId}`
      : `${API_BASE}/api/events`;

    const hasImage = Boolean(formData.image);
    const payload = hasImage
      ? (() => {
          const multipart = new FormData();
          multipart.append('title', formData.title);
          multipart.append('description', formData.description);
          multipart.append('location', formData.location);
          multipart.append('image', formData.image);
          return multipart;
        })()
      : {
          title: formData.title,
          description: formData.description,
          location: formData.location,
        };

    const toastId = toast.loading(isEditing ? 'Updating event...' : 'Posting event...');
    try {
      const res = await axios({
        method: isEditing ? 'put' : 'post',
        url: endpoint,
        data: payload,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (isEditing) {
        setEvents((prev) => prev.map((event) => (event._id === editingEventId ? res.data : event)));
        toast.success('✅ Event updated successfully', { id: toastId });
      } else {
        setEvents((prev) => [res.data, ...prev]);
        toast.success('🎉 Event posted successfully', { id: toastId });
      }

      resetForm();
    } catch (err) {
      const serverMsg = err.response?.data?.error || err.response?.data?.message;
      console.error('Update request failed details:', {
        status: err.response?.status,
        data: err.response?.data,
      });
      if (err.response?.status === 403) {
        toast.error('❌ Admin access required', { id: toastId });
        navigate('/');
      } else {
        toast.error(
          `❌ Failed to ${isEditing ? 'update' : 'post'} event${serverMsg ? `: ${serverMsg}` : ''}`,
          { id: toastId }
        );
      }
      console.error('Error saving event:', err);
    }
  };

  const filteredEvents = events.filter((event) => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return true;

    const searchable = [
      event.title,
      event.description,
      event.location,
      new Date(event.date).toLocaleDateString(),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    return searchable.includes(query);
  });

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
    <div className={`min-h-screen p-6 transition-colors ${isDark ? 'bg-black' : 'bg-gray-100'}`}>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className={`rounded-2xl shadow-xl grid grid-cols-1 md:grid-cols-2 overflow-hidden transition-colors ${isDark ? 'bg-[#111111] border border-gray-800' : 'bg-white'}`}>
          <div className={`p-6 ${isDark ? 'border-r border-gray-800' : 'border-r'}`}>
            <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>Event Image</h3>

            <label className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl h-64 cursor-pointer transition ${isDark ? 'border-gray-700 hover:border-blue-400' : 'border-gray-300 hover:border-blue-500'}`}>
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <>
                  <span className="text-4xl">📷</span>
                  <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Click to upload image</p>
                </>
              )}
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          </div>

          <div className="p-6">
            <h2 className={`text-2xl font-bold mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {editingEventId ? 'Edit Event' : 'Create New Event'}
            </h2>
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

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className={`flex-1 text-white py-2 rounded-lg font-semibold transition ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {editingEventId ? '💾 Update Event' : '🚀 Publish Event'}
                </button>
                {editingEventId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className={`px-4 py-2 rounded-lg border font-medium transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-[#1a1a1a]' : 'border-gray-300 text-slate-700 hover:bg-gray-50'}`}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className={`rounded-2xl shadow-xl p-5 transition-colors ${isDark ? 'bg-[#111111] border border-gray-800' : 'bg-white'}`}>
          <h3 className={`text-xl font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Manage Events</h3>

          <div className={`mb-4 flex items-center gap-2 rounded-xl border px-3 py-2 ${isDark ? 'bg-[#0f0f0f] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
            <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'}`}>🔍</span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events for edit/delete..."
              className={`w-full text-sm bg-transparent outline-none ${isDark ? 'text-white placeholder-gray-500' : 'text-slate-900 placeholder-gray-400'}`}
            />
          </div>

          <div className="space-y-3">
            {filteredEvents.length === 0 && (
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>No events available yet.</p>
            )}

            {filteredEvents.map((event) => (
              <div
                key={event._id}
                className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors ${isDark ? 'border-gray-800 bg-[#0f0f0f]' : 'border-gray-200 bg-gray-50'}`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img
                    src={event.image ? `${API_BASE}${event.image}` : '/fallback.jpg'}
                    alt={event.title}
                    className="w-16 h-16 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className={`font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{event.title}</h4>
                    <p className={`text-xs truncate ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{event.description}</p>
                    <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                      📍 {event.location || 'No location'} • {new Date(event.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => startEdit(event)}
                    className={`px-3 py-1.5 text-sm rounded-lg font-medium transition ${isDark ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(event._id)}
                    disabled={deletingEventId === event._id}
                    className={`px-3 py-1.5 text-sm rounded-lg font-medium transition ${isDark ? 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-800/60' : 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-400'}`}
                  >
                    {deletingEventId === event._id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminForm;
