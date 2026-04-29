import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import { Toaster } from 'react-hot-toast';
// import Events from './pages/Events';
import Login from './pages/Login';
import AdminPostForm from './pages/AdminPostForm';
import EventFeed from './pages/EventFeed';
import Navbar from './components/Navbar';
import EventDetails from './pages/EventDetails';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
function App() {
  return (
    <Router>
      <Navbar />
      <div className="pt-20"> {/* Adjust padding to match your navbar height */}
      <Toaster position="top-center" reverseOrder={false} />
        <Routes>
          <Route path="/" element={<Home />} />
          {/* <Route path="/events" element={<Events />} /> */}
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminPostForm />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/feed" element={<EventFeed />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
