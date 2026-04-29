import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const API_BASE = 'http://localhost:5050';
const CATEGORY_OPTIONS = ['', 'Creator', 'Business', 'Student', 'Community'];

const createEmptyForm = () => ({
  username: '',
  fullName: '',
  bio: '',
  website: '',
  category: '',
});

function Profile() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const { updateUser, logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(createEmptyForm());
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState('');

  const token = localStorage.getItem('token');
  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const hasProfileData = (profileData) => {
    if (!profileData) return false;
    return Boolean(
      profileData.username ||
      profileData.fullName ||
      profileData.bio ||
      profileData.website ||
      profileData.category ||
      profileData.profilePicture
    );
  };

  const syncFormWithProfile = (profileData) => {
    setForm({
      username: profileData?.username || '',
      fullName: profileData?.fullName || '',
      bio: profileData?.bio || '',
      website: profileData?.website || '',
      category: profileData?.category || '',
    });
    setPreviewImage(profileData?.profilePicture ? `${API_BASE}${profileData.profilePicture}` : '');
    setSelectedImage(null);
  };

  useEffect(() => {
    if (!token) {
      toast.error('❌ Please login first');
      navigate('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/profile/me`, { headers: authHeaders });
        const profileData = res.data;
        setProfile(profileData);
        syncFormWithProfile(profileData);
        updateUser(profileData);
        setIsEditing(!hasProfileData(profileData));
      } catch (err) {
        toast.error('❌ Failed to load profile');
        console.error('Profile fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleInput = (event) => {
    const { name, value } = event.target;
    if (name === 'bio' && value.length > 150) return;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedImage(file);
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => setPreviewImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = selectedImage
        ? (() => {
            const formData = new FormData();
            formData.append('username', form.username);
            formData.append('fullName', form.fullName);
            formData.append('bio', form.bio);
            formData.append('website', form.website);
            formData.append('category', form.category);
            formData.append('profilePicture', selectedImage);
            return formData;
          })()
        : form;

      const res = await axios.patch(`${API_BASE}/api/profile/me`, payload, {
        headers: authHeaders,
      });

      setProfile(res.data);
      syncFormWithProfile(res.data);
      updateUser(res.data);
      setIsEditing(false);
      toast.success('✅ Profile updated');
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to update profile';
      toast.error(`❌ ${msg}`);
      console.error('Profile update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleStartEdit = () => {
    syncFormWithProfile(profile);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    syncFormWithProfile(profile);
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-black text-gray-300' : 'bg-gray-50 text-gray-700'}`}>
        Loading profile...
      </div>
    );
  }

  const displayName = profile?.fullName || profile?.name || 'No name set';
  const displayUsername = profile?.username ? `@${profile.username}` : '@username';

  return (
    <div className={`min-h-screen px-4 py-8 transition-colors ${isDark ? 'bg-black' : 'bg-[#f6f8fb]'}`}>
      <div className={`max-w-3xl mx-auto rounded-3xl border shadow-lg overflow-hidden ${isDark ? 'bg-[#0f0f0f] border-gray-800' : 'bg-white border-gray-200'}`}>
        <div className={`px-6 py-5 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'} flex items-center justify-between gap-3`}>
          <div>
            <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>Profile</h1>
            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              {isEditing ? 'Edit your details' : 'Your profile details'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="px-5 py-2 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition"
              >
                Edit Profile
              </button>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-full text-sm font-semibold bg-red-600 text-white hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <img
                src={previewImage || 'https://via.placeholder.com/120x120.png?text=Profile'}
                alt="Profile"
                className="h-24 w-24 rounded-full object-cover ring-2 ring-offset-2 ring-blue-500"
              />
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-medium cursor-pointer hover:bg-blue-700 transition w-fit">
                Change Photo
                <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <label className="space-y-1">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Username</span>
                <div className={`flex items-center rounded-xl border px-3 ${isDark ? 'border-gray-700 bg-[#151515]' : 'border-gray-300 bg-white'}`}>
                  <span className={`${isDark ? 'text-gray-500' : 'text-gray-400'}`}>@</span>
                  <input
                    name="username"
                    value={form.username}
                    onChange={handleInput}
                    placeholder="username"
                    className={`w-full px-2 py-2.5 outline-none bg-transparent ${isDark ? 'text-white' : 'text-slate-900'}`}
                  />
                </div>
              </label>

              <label className="space-y-1">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Full Name</span>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleInput}
                  placeholder="Your full name"
                  className={`w-full rounded-xl border px-3 py-2.5 outline-none ${isDark ? 'border-gray-700 bg-[#151515] text-white' : 'border-gray-300 bg-white text-slate-900'}`}
                />
              </label>

              <label className="space-y-1">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Bio</span>
                <textarea
                  name="bio"
                  value={form.bio}
                  onChange={handleInput}
                  rows={3}
                  placeholder="Tell people about yourself..."
                  className={`w-full rounded-xl border px-3 py-2.5 outline-none resize-none ${isDark ? 'border-gray-700 bg-[#151515] text-white' : 'border-gray-300 bg-white text-slate-900'}`}
                />
                <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{form.bio.length}/150</p>
              </label>

              <label className="space-y-1">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Website</span>
                <input
                  name="website"
                  value={form.website}
                  onChange={handleInput}
                  placeholder="https://yourlink.com"
                  className={`w-full rounded-xl border px-3 py-2.5 outline-none ${isDark ? 'border-gray-700 bg-[#151515] text-white' : 'border-gray-300 bg-white text-slate-900'}`}
                />
              </label>

              <label className="space-y-1">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Category</span>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleInput}
                  className={`w-full rounded-xl border px-3 py-2.5 outline-none ${isDark ? 'border-gray-700 bg-[#151515] text-white' : 'border-gray-300 bg-white text-slate-900'}`}
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option || 'none'} value={option}>
                      {option || 'Not specified'}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCancelEdit}
                className={`px-5 py-2.5 rounded-full text-sm font-medium border ${isDark ? 'border-gray-700 text-gray-300 hover:bg-[#171717]' : 'border-gray-300 text-slate-700 hover:bg-gray-50'}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <img
                src={previewImage || 'https://via.placeholder.com/120x120.png?text=Profile'}
                alt="Profile"
                className="h-24 w-24 rounded-full object-cover ring-2 ring-offset-2 ring-blue-500"
              />
              <div>
                <p className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{displayName}</p>
                <p className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{displayUsername}</p>
              </div>
            </div>

            <div className={`rounded-2xl border p-5 ${isDark ? 'border-gray-800 bg-[#121212]' : 'border-gray-200 bg-gray-50'}`}>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <p className={`text-xs uppercase tracking-wide ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Bio</p>
                  <p className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{profile?.bio || 'No bio yet.'}</p>
                </div>

                <div>
                  <p className={`text-xs uppercase tracking-wide ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Website</p>
                  {profile?.website ? (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm mt-1 inline-block text-blue-500 hover:underline"
                    >
                      {profile.website}
                    </a>
                  ) : (
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>No website link.</p>
                  )}
                </div>

                <div>
                  <p className={`text-xs uppercase tracking-wide ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Category</p>
                  <p className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{profile?.category || 'Not specified'}</p>
                </div>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium border ${isDark ? 'border-gray-700 text-gray-300 hover:bg-[#171717]' : 'border-gray-300 text-slate-700 hover:bg-gray-50'}`}
              >
                Back
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
