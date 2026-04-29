import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import LikeableMedia from '../components/LikeableMedia.jsx';

const MotionCard = motion.div;

function EventFeed() {
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState(null);
  const [activeCommentEventId, setActiveCommentEventId] = useState(null);
  const [commentTexts, setCommentTexts] = useState({});
  const [bouncingLikeEventId, setBouncingLikeEventId] = useState(null);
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

  const getUserId = () => user?.id || user?._id;

  const likesContainUser = (likes, userId) =>
    likes.some((id) => String(id) === String(userId));

  const handleLike = async (eventId, nextLiked = null) => {
    const token = localStorage.getItem('token');
    const userId = getUserId();
    if (!userId) return;

    const targetEvent = events.find((event) => event._id === eventId);
    if (!targetEvent) return;

    const currentlyLiked = likesContainUser(targetEvent.likes, userId);
    const resolvedNextLiked = typeof nextLiked === 'boolean' ? nextLiked : !currentlyLiked;
    if (currentlyLiked === resolvedNextLiked) return;

    const previousLikes = targetEvent.likes;

    try {
      setEvents((prev) =>
        prev.map((event) => {
          if (event._id !== eventId) return event;
          return {
            ...event,
            likes: resolvedNextLiked
              ? [...event.likes, userId]
              : event.likes.filter((id) => String(id) !== String(userId)),
          };
        })
      );

      const res = await axios.put(
        `http://localhost:5050/api/events/${eventId}/like`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Keep local state in sync with backend-populated likes list.
      if (Array.isArray(res.data?.likes)) {
        setEvents((prev) =>
          prev.map((event) =>
            event._id === eventId
              ? { ...event, likes: res.data.likes }
              : event
          )
        );
      }

      if (resolvedNextLiked) {
        setBouncingLikeEventId(eventId);
        setTimeout(() => setBouncingLikeEventId(null), 300);
      }
    } catch (err) {
      setEvents((prev) =>
        prev.map((event) => {
          if (event._id !== eventId) return event;
          return {
            ...event,
            likes: previousLikes,
          };
        })
      );
      console.error('Error liking event:', err);
    }
  };

  const isLiked = (event) => {
    const userId = getUserId();
    if (!userId) return false;
    return likesContainUser(event.likes, userId);
  };

  const handleCommentSubmit = async (eventId) => {
    const text = commentTexts[eventId]?.trim();
    if (!text) return;

    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(
        `http://localhost:5050/api/events/${eventId}/comment`,
        { text, userId: getUserId() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setEvents((prev) =>
        prev.map((event) => (
          event._id === eventId ? { ...event, comments: res.data } : event
        ))
      );

      setCommentTexts((prev) => ({ ...prev, [eventId]: '' }));
    } catch (err) {
      console.error('Error posting comment:', err);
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
          <span>Up to date • {filteredEvents.length} events</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mb-6">
        <div className={`flex items-center gap-2 rounded-2xl border px-4 py-3 ${isDark ? 'bg-[#101010] border-gray-800' : 'bg-white border-slate-200'}`}>
          <span className={`${isDark ? 'text-gray-500' : 'text-slate-400'}`}>🔍</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search events by title, location, or date..."
            className={`w-full bg-transparent outline-none text-sm ${isDark ? 'text-white placeholder-gray-500' : 'text-slate-900 placeholder-slate-400'}`}
          />
        </div>
      </div>

      {/* EVENTS GRID */}
      <div className="max-w-6xl mx-auto grid gap-6 sm:gap-7 md:grid-cols-2 xl:grid-cols-3">
        {filteredEvents.map((event, index) => (
          <MotionCard
            key={event._id}
            className={`relative rounded-[26px] shadow-md border hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden ${isDark ? 'bg-[#111111] border-gray-800' : 'bg-white/90 border-slate-100'}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            {/* IMAGE */}
            <LikeableMedia
              src={
                event.image
                  ? `http://localhost:5050${event.image}`
                  : '/fallback.jpg'
              }
              alt={event.title}
              imageClassName="w-full h-64 sm:h-60 object-cover"
              onSingleTap={() => navigate(`/events/${event._id}`)}
              onDoubleTap={() => handleLike(event._id, true)}
            />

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
                <span className={`text-2xl leading-none like-button-heart ${bouncingLikeEventId === event._id ? 'is-bouncing' : ''}`}>{isLiked(event) ? "❤️" : "🤍"}</span>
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
          </MotionCard>
        ))}
      </div>
      {filteredEvents.length === 0 && (
        <div className={`max-w-6xl mx-auto mt-8 text-center text-sm ${isDark ? 'text-gray-500' : 'text-slate-500'}`}>
          No events found for "{searchTerm}".
        </div>
      )}
    </div>
  );
}

export default EventFeed;
