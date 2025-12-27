import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import axios from 'axios';

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5050/api/events/${id}`)
      .then(res => setEvent(res.data))
      .catch(err => console.error("Error fetching event details:", err));
  }, [id]);

  if (!event) return (
    <div className={`text-center p-8 min-h-screen flex items-center justify-center transition-colors ${isDark ? 'bg-black' : 'bg-white'}`}>
      <p className={isDark ? 'text-gray-400' : 'text-slate-600'}>Loading...</p>
    </div>
  );

  return (
    <div className={`min-h-screen transition-colors px-4 py-8 ${isDark ? 'bg-black' : 'bg-white'}`}>
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className={`mb-6 px-4 py-2 rounded transition ${isDark ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
        >
          ← Back
        </button>

        {/* Event Image */}
        <img
          src={`http://localhost:5050${event.image}`}
          alt={event.title}
          className="w-full h-96 object-cover rounded-lg shadow-lg mb-6"
        />

        {/* Event Content */}
        <div className={`rounded-lg p-6 transition-colors ${isDark ? 'bg-[#111111]' : 'bg-gray-50'}`}>
          <h1 className={`text-4xl font-bold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>{event.title}</h1>
          
          <p className={`mb-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            📍 {event.location} | 🗓️ {new Date(event.date).toLocaleString()}
          </p>
          
          <hr className={`mb-6 ${isDark ? 'border-gray-800' : 'border-gray-300'}`} />
          
          <div className={`whitespace-pre-line leading-relaxed text-base ${isDark ? 'text-gray-300' : 'text-gray-800'}`}>
            {event.description}
          </div>
        </div>

        {/* Event Stats */}
        <div className={`mt-8 rounded-lg p-6 grid grid-cols-2 gap-4 transition-colors ${isDark ? 'bg-[#111111]' : 'bg-gray-50'}`}>
          <div className={`p-4 rounded-lg text-center ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}>
            <p className={`text-3xl font-bold ${isDark ? 'text-red-400' : 'text-red-600'}`}>❤️ {event.likes?.length || 0}</p>
            <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Likes</p>
          </div>
          <div className={`p-4 rounded-lg text-center ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}>
            <p className={`text-3xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>💬 {event.comments?.length || 0}</p>
            <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Comments</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
