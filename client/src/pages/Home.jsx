import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import axios from 'axios';
import AOS from 'aos';
import 'aos/dist/aos.css';

const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark } = useTheme();

  const [latestEvents, setLatestEvents] = useState([]);

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });

    const fetchLatestEvents = async () => {
      try {
        const res = await axios.get('http://localhost:5050/api/events');
        const sorted = res.data
          .sort((a, b) => new Date(b.date) - new Date(a.date))
          .slice(0, 3);
        setLatestEvents(sorted);
      } catch (err) {
        console.error('Error fetching events:', err);
      }
    };

    fetchLatestEvents();
  }, []);

  const handleExploreClick = () => navigate('/feed');
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div
      className={`min-h-[100svh] flex flex-col overflow-x-hidden transition-colors ${
        isDark
          ? 'bg-black'
          : 'bg-gradient-to-b from-blue-100 via-white to-purple-100'
      }`}
    >
      {/* HERO */}
      <section className="relative isolate overflow-hidden" data-aos="fade-down">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.pexels.com/photos/1181371/pexels-photo-1181371.jpeg?auto=compress&cs=tinysrgb&w=1200')",
          }}
        />
        <div className={`absolute inset-0 ${isDark ? 'bg-black/60' : 'bg-black/40'}`} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center text-white">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold mb-4">
            Welcome to CampusConnect
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg text-gray-100 mb-8">
            Stay updated with all the latest college events and connect with your peers.
          </p>

          <button
            onClick={handleExploreClick}
            className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-sm sm:text-base font-medium py-3 px-10 rounded-full shadow-lg transition"
          >
            Explore Events
          </button>
        </div>
      </section>

      {/* WHY */}
      <section
        className={`py-12 sm:py-16 transition-colors ${
          isDark ? 'bg-black' : 'bg-gradient-to-b from-blue-50 to-sky-50'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className={`text-xl sm:text-2xl md:text-3xl font-semibold mb-8 ${
              isDark ? 'text-white' : 'text-slate-800'
            }`}
            data-aos="fade-up"
          >
            Why CampusConnect?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              {
                title: 'Discover Events',
                icon: '🎉',
                text: 'From fests to workshops — never miss a beat.',
                aos: 'fade-right',
              },
              {
                title: 'Connect with Friends',
                icon: '🤝',
                text: 'Build your college network easily.',
                aos: 'fade-up',
              },
              {
                title: 'Real-Time Interactions',
                icon: '💬',
                text: 'Like, comment, and share instantly.',
                aos: 'fade-left',
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                data-aos={feature.aos}
                className={`rounded-2xl p-6 shadow-md hover:shadow-lg transition hover:-translate-y-1 ${
                  isDark ? 'bg-[#111111] text-white' : 'bg-white text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <span className="text-2xl">{feature.icon}</span>
                </div>
                <p className={isDark ? 'text-slate-300' : 'text-slate-600'}>
                  {feature.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTS */}
      <section
        className={`py-12 sm:py-16 transition-colors ${
          isDark ? 'bg-black' : 'bg-white'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2
            className={`text-xl sm:text-2xl md:text-3xl font-semibold mb-8 ${
              isDark ? 'text-white' : 'text-slate-800'
            }`}
            data-aos="fade-up"
          >
            Upcoming Events
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {latestEvents.map((event) => (
              <div
                key={event._id}
                data-aos="zoom-in"
                className={`rounded-2xl overflow-hidden border shadow-md hover:shadow-lg transition ${
                  isDark
                    ? 'bg-[#111111] border-slate-700'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="w-full h-44 sm:h-48 overflow-hidden">
                  <img
                    src={`http://localhost:5050${event.image}`}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 space-y-2">
                  <h4 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {event.title}
                  </h4>

                  <p className={`text-sm line-clamp-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {event.description}
                  </p>

                  <p className={`text-xs ${isDark ? 'text-slate-500' : 'text-gray-500'}`}>
                    📅 {new Date(event.date).toLocaleDateString()}
                  </p>

                  <button
                    onClick={() => navigate(`/events/${event._id}`)}
                    className={`mt-3 inline-flex items-center justify-center text-sm font-medium px-5 py-2 rounded-full border transition ${
                      isDark
                        ? 'border-blue-500 text-blue-400 hover:bg-blue-500/20'
                        : 'border-blue-500 text-blue-600 hover:bg-blue-50'
                    }`}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}

            {latestEvents.length === 0 && (
              <div className="col-span-full text-center text-slate-500">
                No events available...
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative isolate overflow-hidden" data-aos="fade-up">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.pexels.com/photos/2150/sky-space-dark-galaxy.jpg?auto=compress&cs=tinysrgb&w=1200')",
          }}
        />
        <div className={`absolute inset-0 ${isDark ? 'bg-black/80' : 'bg-black/70'}`} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center text-white">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold mb-4">
            Ready to dive in?
          </h2>

          <p className="max-w-xl mx-auto text-gray-200 mb-8">
            Create your account and start connecting today.
          </p>

          {user ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 active:scale-95 py-3 px-10 rounded-full transition"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => navigate('/signup')}
              className="bg-blue-500 hover:bg-blue-600 active:scale-95 py-3 px-10 rounded-full transition"
            >
              Sign Up
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
