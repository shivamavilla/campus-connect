import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

function EventFeed() {
  const [events, setEvents] = useState([]);
  const [user, setUser] = useState(null);
  const [heartPop, setHeartPop] = useState(null);
  const [activeCommentEventId, setActiveCommentEventId] = useState(null);
  const [commentTexts, setCommentTexts] = useState({}); // 🔥 Key = eventId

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

  const handleCommentChange = (eventId, text) => {
    setCommentTexts((prev) => ({ ...prev, [eventId]: text }));
  };

  const handleCommentSubmit = async (eventId) => {
    const token = localStorage.getItem('token');
    const comment = commentTexts[eventId]?.trim();
    if (!comment) return;

    try {
      const res = await axios.post(
        `http://localhost:5050/api/events/${eventId}/comment`,
        { text: comment, userId: user._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const updatedEvent = res.data;
      setEvents((prev) =>
        prev.map((e) => (e._id === eventId ? updatedEvent : e))
      );
      setCommentTexts((prev) => ({ ...prev, [eventId]: '' }));
    } catch (err) {
      console.error('Error posting comment:', err);
    }
  };

  return (
    <div className="px-4 py-8 max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold mb-6">📅 Event Feed</h2>

      <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event, index) => (
          <motion.div
            key={event._id}
            className="relative bg-white rounded-2xl shadow-md hover:shadow-xl border"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div
              onDoubleClick={() => handleLike(event._id)}
              className="cursor-pointer relative"
            >
              <img
                src={event.image ? `http://localhost:5050${event.image}` : '/fallback.jpg'}
                alt={event.title}
                className="w-full h-60 object-cover rounded-t-2xl"
              />

<AnimatePresence>
  {heartPop === event._id && (
    <motion.div
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 2.5 }}  // 🚀 Bigger heart
      exit={{ opacity: 0, scale: 0.5 }}
      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-red-600"
      style={{ fontSize: '6rem' }}  // 💥 Make it large
    >
      ❤️
    </motion.div>
  )}
</AnimatePresence>

              <div className="p-4 space-y-2" onClick={() => navigate(`/events/${event._id}`)}>
                <h3 className="text-xl font-semibold">{event.title}</h3>
                <p className="text-sm text-gray-700 line-clamp-2">{event.description}</p>
                {event.location && (
                  <p className="text-sm text-blue-600 font-medium">📍 {event.location}</p>
                )}
                <p className="text-xs text-gray-400">
                  Posted on: {new Date(event.date).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="px-4 pb-2 flex justify-between items-center text-gray-600 text-sm">
              <button onClick={() => handleLike(event._id)} className="flex items-center gap-1">
                <span>{isLiked(event) ? '❤️' : '🤍'}</span>
                <span>{event.likes.length} Likes</span>
              </button>

              <button
                className="text-blue-500 text-xs"
                onClick={() =>
                  setActiveCommentEventId((prev) => (prev === event._id ? null : event._id))
                }
              >
                💬 {event.comments?.length || 0} Comments
              </button>
            </div>

            {/* 🔽 Comments Section */}
            {activeCommentEventId === event._id && (
              <div className="px-4 pb-4">
                {event.comments?.slice(-2).map((c, i) => (
                  <div key={i} className="text-sm text-gray-700 mb-1">
                    💬 {c.text}
                  </div>
                ))}

                <input
                  type="text"
                  className="w-full border px-3 py-1 mt-2 rounded text-sm"
                  placeholder="Write a comment..."
                  value={commentTexts[event._id] || ''}
                  onChange={(e) => handleCommentChange(event._id, e.target.value)}
                  onKeyDown={(e) =>
                    e.key === 'Enter' && handleCommentSubmit(event._id)
                  }
                />
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export default EventFeed;
