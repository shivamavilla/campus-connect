import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx'; // ✅ context
import AOS from 'aos';
import 'aos/dist/aos.css';

const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // ✅ user context

  // ✅ Initialize AOS animations
  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  const handleExploreClick = () => {
    navigate('/feed');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex flex-col gap-20">
      {/* Hero Section */}
      <section className="text-center bg-gradient-to-r from-gray-100 via-white to-gray-50 py-24 px-4" data-aos="fade-down">
        <h1 className="text-4xl md:text-6xl font-semibold mb-6 leading-tight">Welcome to CampusConnect</h1>
        <p className="max-w-2xl mx-auto text-lg text-gray-600 mb-8">
          Stay updated with all the latest college events and connect with your peers.
        </p>
        <button onClick={handleExploreClick} className="bg-black text-white font-medium py-4 px-10 rounded-full hover:opacity-80 transition">
          Explore Events
        </button>
      </section>

      {/* Features Section */}
      <section className="text-center px-4">
        <h2 className="text-3xl md:text-4xl font-semibold mb-12" data-aos="fade-up">Why CampusConnect?</h2>
        <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
          {[
            { title: "🎉 Discover Events", text: "From fests to workshops — never miss a beat on campus happenings.", aos: "fade-right" },
            { title: "🤝 Connect with Friends", text: "Make friends, share updates, and build your college network.", aos: "fade-up" },
            { title: "💬 Real-Time Interactions", text: "Like, comment, and share event updates instantly.", aos: "fade-left" },
          ].map((feature, idx) => (
            <div key={idx} className="bg-white rounded-2xl shadow-lg p-8 hover:scale-105 transition duration-300" data-aos={feature.aos}>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-gray-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="px-4">
        <h2 className="text-3xl md:text-4xl font-semibold mb-12 text-center" data-aos="fade-up">🔥 Upcoming Events</h2>
        <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
          {[
            { title: "Hackathon 2025", text: "Join our 36-hour coding marathon. Exciting prizes await!", aos: "zoom-in" },
            { title: "Tech Talk: AI in 2025", text: "Listen to experts from the industry and upskill yourself.", aos: "zoom-in" },
            { title: "Cultural Fest", text: "Get ready for a week of music, drama, and dance!", aos: "zoom-in" },
          ].map((event, idx) => (
            <div key={idx} className="bg-gray-50 border rounded-2xl shadow-md p-8 hover:shadow-xl transition" data-aos={event.aos}>
              <h4 className="text-xl font-semibold mb-2">{event.title}</h4>
              <p className="text-gray-600">{event.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="text-center bg-gradient-to-r from-gray-800 to-black text-white py-20 px-4" data-aos="fade-up">
        <h2 className="text-3xl md:text-5xl font-semibold mb-6">Ready to dive in?</h2>
        <p className="mb-8 max-w-xl mx-auto text-lg text-gray-300">Create your account and start connecting today!</p>

        {user ? (
          <button onClick={handleLogout} className="bg-red-500 text-white font-medium py-4 px-10 rounded-full hover:bg-red-600 transition">
            Logout
          </button>
        ) : (
          <button onClick={() => navigate('/signup')} className="bg-white text-black font-medium py-4 px-10 rounded-full hover:bg-gray-200 transition">
            Sign Up
          </button>
        )}
      </section>
    </div>
  );
};

export default Home;
