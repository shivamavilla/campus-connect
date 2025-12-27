import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';

function EventFeed() {
  const [events, setEvents] = useState([]);
  const [user, setUser] = useState(null);
  const [heartPop, setHeartPop] = useState(null);
  const [activeCommentEventId, setActiveCommentEventId] = useState(null);
  const [commentTexts, setCommentTexts] = useState({});
  const { isDark } = useTheme();

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(storedUser));

    axios
      .get('http://localhost:5050/api/events', {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setEvents(res.data))
      .catch((err) => console.error('Error fetching events:', err));
  }, [navigate]);

  const handleLike = async (eventId) => {
    const token = localStorage.getItem('token');
    const userId = user._id;

    try {
      await axios.put(
        `http://localhost:5050/api/events/${eventId}/like`,
        { userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEvents((prev) =>
        prev.map((event) =>
          event._id === eventId
            ? {
                ...event,
                likes: event.likes.includes(userId)
                  ? event.likes.filter((id) => id !== userId)
                  : [...event.likes, userId],
              }
            : event
        )
      );

      setHeartPop(eventId);
      setTimeout(() => setHeartPop(null), 600);
    } catch (err) {
      console.error('Error liking event:', err);
    }
  };

  const isLiked = (event) => user && event.likes.includes(user._id);

  const handleCommentSubmit = async (eventId) => {
    const text = commentTexts[eventId]?.trim();
    if (!text) return;

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(
        `http://localhost:5050/api/events/${eventId}/comment`,
        { text, userId: user._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEvents((prev) =>
        prev.map((event) => (event._id === eventId ? res.data : event))
      );

      setCommentTexts((prev) => ({ ...prev, [eventId]: '' }));
    } catch (err) {
      console.error('Error posting comment:', err);
    }
  };

  return (
    <div className={`min-h-screen px-4 sm:px-6 lg:px-10 py-6 sm:py-10 transition-colors ${isDark ? 'bg-black' : 'bg-gradient-to-b from-[#eef3fb] to-[#f7f9ff]'}`}>

      {/* HEADER */}
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-8">
        <div>
          <p className={`text-xs uppercase tracking-[0.25em] ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>Campus</p>
          <h2 className={`text-3xl sm:text-4xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Event Cards</h2>
          <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>Discover what's happening around you today.</p>
        </div>

        <div className={`flex items-center gap-3 text-xs ${isDark ? 'text-gray-500' : 'text-slate-500'}`}>
          <span className={`hidden sm:inline-block h-1 w-14 rounded-full ${isDark ? 'bg-gray-700' : 'bg-slate-300'}`} />
          <span>Up to date • {events.length} events</span>
        </div>
      </div>

      {/* EVENTS GRID */}
      <div className="max-w-6xl mx-auto grid gap-6 sm:gap-7 md:grid-cols-2 xl:grid-cols-3">
        {events.map((event, index) => (
          <motion.div
            key={event._id}
            className={`relative rounded-[26px] shadow-md border hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden ${isDark ? 'bg-[#111111] border-gray-800' : 'bg-white/90 border-slate-100'}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            {/* IMAGE */}
            <div onDoubleClick={() => handleLike(event._id)} className="relative cursor-pointer group">
              <img
                src={
                  event.image
                    ? `http://localhost:5050${event.image}`
                    : '/fallback.jpg'
                }
                alt={event.title}
                className="w-full h-64 sm:h-60 object-cover"
              />

              {/* DOUBLE-TAP HEART */}
              <AnimatePresence>
                {heartPop === event._id && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.2 }}
                    animate={{ opacity: 1, scale: 2.6 }}
                    exit={{ opacity: 0, scale: 0.2 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <span className="text-red-500 text-6xl drop-shadow-xl">❤️</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* CONTENT */}
            <div className="px-5 pt-4 pb-3 cursor-pointer" onClick={() => navigate(`/events/${event._id}`)}>
              <h3 className={`text-lg sm:text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{event.title}</h3>
              <p className={`text-xs sm:text-sm line-clamp-2 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{event.description}</p>

              <div className={`flex items-center justify-between text-xs mt-2 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                {event.location ? (
                  <p className={`flex items-center gap-1 font-medium ${isDark ? 'text-blue-400' : 'text-sky-600'}`}>
                    <span className="text-base">📍</span>
                    {event.location}
                  </p>
                ) : (
                  <span />
                )}
                <p>{new Date(event.date).toLocaleDateString()}</p>
              </div>
            </div>

            {/* ACTION ROW */}
            <div className={`px-5 pb-3 pt-1 flex items-center justify-between text-xs sm:text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
              <button onClick={() => handleLike(event._id)} className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition ${isDark ? 'bg-[#1a1a1a] hover:bg-[#222222]' : 'bg-slate-50 hover:bg-slate-100'}`}>
                <span className="text-base">{isLiked(event) ? "❤️" : "🤍"}</span>
                <span>{event.likes.length}</span>
              </button>

              <button
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 transition ${isDark ? 'hover:bg-[#1a1a1a]' : 'hover:bg-slate-50'}`}
                onClick={() =>
                  setActiveCommentEventId((prev) => (prev === event._id ? null : event._id))
                }
              >
                💬 {event.comments?.length || 0}
              </button>
            </div>

            {/* COMMENTS */}
            {activeCommentEventId === event._id && (
              <div className={`px-5 pb-4 pt-1 space-y-2 border-t transition-colors ${isDark ? 'bg-[#0a0a0a] border-gray-800' : 'bg-slate-50/60 border-slate-100'}`}>
                <div className={`space-y-1 max-h-24 overflow-y-auto pr-1`}>
                  {event.comments?.length ? (
                    event.comments.slice(-2).map((c, i) => (
                      <div key={i} className={`text-xs sm:text-sm rounded-xl px-3 py-1.5 ${isDark ? 'bg-[#1a1a1a] text-gray-300' : 'bg-white text-slate-700'}`}>
                        💬 {c.text}
                      </div>
                    ))
                  ) : (
                    <p className={`text-[11px] ${isDark ? 'text-gray-600' : 'text-slate-400'}`}>No comments yet.</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={commentTexts[event._id] || ""}
                    onChange={(e) =>
                      setCommentTexts((prev) => ({ ...prev, [event._id]: e.target.value }))
                    }
                    onKeyDown={(e) => e.key === 'Enter' && handleCommentSubmit(event._id)}
                    className={`flex-1 text-xs sm:text-sm border rounded-full px-3 py-2 focus:ring-2 focus:ring-sky-200 outline-none transition-colors ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white placeholder-gray-500' : 'border-slate-200 bg-white'}`}
                  />

                  <button
                    onClick={() => handleCommentSubmit(event._id)}
                    className="h-9 px-4 rounded-full bg-sky-500 text-white text-xs font-medium hover:bg-sky-600 transition"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default EventFeed;
