import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:5050/api/events/${id}`)
      .then(res => setEvent(res.data))
      .catch(err => console.error("Error fetching event details:", err));
  }, [id]);

  if (!event) return <div className="text-center p-8">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Back Button */}
      {/* <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        ← Back
      </button> */}

      <img
        src={`http://localhost:5050${event.image}`}
        alt={event.title}
        className="w-full h-64 object-cover rounded-lg shadow"
      />
      <h1 className="text-3xl font-bold mt-6 mb-2">{event.title}</h1>
      <p className="text-gray-600 mb-4 text-sm">
        📍 {event.location} | 🗓️ {new Date(event.date).toLocaleString()}
      </p>
      <hr className="mb-4" />
      <div className="text-gray-800 whitespace-pre-line leading-relaxed">
        {event.description}
      </div>
      
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        ← Back
      </button>
    </div>
    
  );
}

export default EventDetails;
