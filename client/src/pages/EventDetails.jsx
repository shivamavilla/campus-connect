import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5050';

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [replyInputs, setReplyInputs] = useState({});
  const [submittingReplyFor, setSubmittingReplyFor] = useState(null);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [usersModal, setUsersModal] = useState({
    open: false,
    title: '',
    users: [],
  });
  const commentTapRef = useRef({});

  const token = localStorage.getItem('token');
  const currentUserId = user?.id || user?._id;

  const authHeaders = useMemo(
    () => (token ? { Authorization: `Bearer ${token}` } : {}),
    [token]
  );

  const getUserName = (userRef) => {
    if (!userRef) return 'Unknown user';
    if (typeof userRef === 'string') return 'Unknown user';
    return userRef.fullName || (userRef.username ? `@${userRef.username}` : '') || userRef.name || userRef.email || 'Unknown user';
  };

  const getUserIdValue = (userRef) => {
    if (!userRef) return null;
    if (typeof userRef === 'string') return userRef;
    return userRef._id || userRef.id || null;
  };

  const isOwnComment = (comment) => {
    const commentUserId = getUserIdValue(comment?.user);
    if (!commentUserId || !currentUserId) return false;
    return String(commentUserId) === String(currentUserId);
  };

  const toUserList = (arr) => (arr || [])
    .map((item) => (typeof item === 'string' ? null : item))
    .filter(Boolean);

  const formatLikedByText = (arr) => {
    const users = toUserList(arr);
    const count = users.length;
    if (!count) return 'Be the first to like this';
    if (count === 1) return `Liked by ${getUserName(users[0])}`;
    return `Liked by ${getUserName(users[0])} and ${count - 1} others`;
  };

  const openUsersModal = (title, users) => {
    setUsersModal({
      open: true,
      title,
      users: toUserList(users),
    });
  };

  const uniqueCommentUsers = useMemo(() => {
    if (!event?.comments?.length) return [];
    const map = new Map();
    event.comments.forEach((comment) => {
      if (comment.user && typeof comment.user !== 'string') {
        map.set(comment.user._id, comment.user);
      }
    });
    return [...map.values()];
  }, [event]);

  const includesUser = (arr) => {
    if (!currentUserId || !Array.isArray(arr)) return false;
    return arr.some((item) => {
      const idValue = typeof item === 'string' ? item : item?._id;
      return String(idValue) === String(currentUserId);
    });
  };

  const fetchEvent = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/events/${id}`, { headers: authHeaders });
      setEvent(res.data);
    } catch (err) {
      toast.error('❌ Failed to load event details');
      console.error('Error fetching event details:', err);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLikeComment = async (commentId) => {
    if (!token) return toast.error('❌ Please login to like comments');
    try {
      const res = await axios.put(
        `${API_BASE}/api/events/${id}/comments/${commentId}/like`,
        {},
        { headers: authHeaders }
      );
      setEvent((prev) => ({ ...prev, comments: res.data }));
    } catch (err) {
      toast.error('❌ Failed to like comment');
      console.error('Error liking comment:', err);
    }
  };

  const handleReplySubmit = async (commentId) => {
    const text = (replyInputs[commentId] || '').trim();
    if (!text) return;
    if (!token) return toast.error('❌ Please login to reply');

    setSubmittingReplyFor(commentId);
    try {
      const res = await axios.post(
        `${API_BASE}/api/events/${id}/comments/${commentId}/reply`,
        { text },
        { headers: authHeaders }
      );
      setEvent((prev) => ({ ...prev, comments: res.data }));
      setReplyInputs((prev) => ({ ...prev, [commentId]: '' }));
    } catch (err) {
      toast.error('❌ Failed to reply');
      console.error('Error replying to comment:', err);
    } finally {
      setSubmittingReplyFor(null);
    }
  };

  const handleLikeReply = async (commentId, replyId) => {
    if (!token) return toast.error('❌ Please login to like replies');
    try {
      const res = await axios.put(
        `${API_BASE}/api/events/${id}/comments/${commentId}/replies/${replyId}/like`,
        {},
        { headers: authHeaders }
      );
      setEvent((prev) => ({ ...prev, comments: res.data }));
    } catch (err) {
      toast.error('❌ Failed to like reply');
      console.error('Error liking reply:', err);
    }
  };

  const handleCommentTouchEnd = (commentId) => {
    const now = Date.now();
    const last = commentTapRef.current[commentId] || 0;
    if (now - last < 280) {
      // Keep interaction parity with Instagram double tap gesture.
      commentTapRef.current[commentId] = 0;
      return;
    }
    commentTapRef.current[commentId] = now;
  };

  const startCommentEdit = (comment) => {
    setEditingCommentId(comment._id);
    setEditingCommentText(comment.text || '');
  };

  const saveCommentEdit = async (commentId) => {
    if (!token) return toast.error('❌ Please login');
    const nextText = editingCommentText.trim();
    if (!nextText) return;

    try {
      const res = await axios.put(
        `${API_BASE}/api/events/${id}/comments/${commentId}`,
        { text: nextText },
        { headers: authHeaders }
      );
      setEvent((prev) => ({ ...prev, comments: res.data }));
      setEditingCommentId(null);
      setEditingCommentText('');
      toast.success('✅ Comment updated');
    } catch (err) {
      toast.error('❌ Failed to update comment');
      console.error('Error updating comment:', err);
    }
  };

  const deleteComment = async (commentId) => {
    if (!token) return toast.error('❌ Please login');
    try {
      const res = await axios.delete(
        `${API_BASE}/api/events/${id}/comments/${commentId}`,
        { headers: authHeaders }
      );
      setEvent((prev) => ({ ...prev, comments: res.data }));
      toast.success('🗑️ Comment deleted');
    } catch (err) {
      toast.error('❌ Failed to delete comment');
      console.error('Error deleting comment:', err);
    }
  };

  if (!event) {
    return (
      <div className={`text-center p-8 min-h-screen flex items-center justify-center transition-colors ${isDark ? 'bg-black' : 'bg-white'}`}>
        <p className={isDark ? 'text-gray-400' : 'text-slate-600'}>Loading...</p>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors px-4 py-8 ${isDark ? 'bg-black' : 'bg-white'}`}>
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          ← Back
        </button>

        <img
          src={`${API_BASE}${event.image}`}
          alt={event.title}
          className="w-full h-96 object-cover rounded-lg shadow-lg mb-6"
        />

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

        <div className={`mt-8 rounded-lg p-6 grid grid-cols-2 gap-4 transition-colors ${isDark ? 'bg-[#111111]' : 'bg-gray-50'}`}>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}>
            <p className={`text-3xl font-bold ${isDark ? 'text-red-400' : 'text-red-600'}`}>❤️ {event.likes?.length || 0}</p>
            <button
              type="button"
              onClick={() => event.likes?.length && openUsersModal('Liked by', event.likes)}
              disabled={!event.likes?.length}
              className={`mt-2 text-sm text-left ${event.likes?.length ? 'underline underline-offset-2' : ''} ${isDark ? 'text-gray-300 disabled:text-gray-500' : 'text-gray-700 disabled:text-gray-500'}`}
            >
              {formatLikedByText(event.likes)}
            </button>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}>
            <p className={`text-3xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>💬 {event.comments?.length || 0}</p>
            <p className={`text-sm mt-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Comments</p>
            <button
              type="button"
              onClick={() => uniqueCommentUsers.length && openUsersModal('Commented by', uniqueCommentUsers)}
              disabled={!uniqueCommentUsers.length}
              className={`mt-2 text-sm text-left ${uniqueCommentUsers.length ? 'underline underline-offset-2' : ''} ${isDark ? 'text-gray-300 disabled:text-gray-500' : 'text-gray-700 disabled:text-gray-500'}`}
            >
              {uniqueCommentUsers.length
                ? `${uniqueCommentUsers.length} people commented`
                : 'No comments yet'}
            </button>
          </div>
        </div>

        <div className={`mt-8 rounded-lg p-6 transition-colors ${isDark ? 'bg-[#111111]' : 'bg-gray-50'}`}>
          <h2 className={`text-xl font-semibold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Comments & Replies</h2>

          <div className="space-y-4">
            {event.comments?.length ? (
              event.comments.map((comment) => (
                <div
                  key={comment._id}
                  className={`rounded-lg p-4 border ${isDark ? 'bg-[#0f0f0f] border-gray-800' : 'bg-white border-gray-200'}`}
                  onTouchEnd={() => isOwnComment(comment) && handleCommentTouchEnd(comment._id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{getUserName(comment.user)}</p>
                      {editingCommentId === comment._id ? (
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            value={editingCommentText}
                            onChange={(e) => setEditingCommentText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && saveCommentEdit(comment._id)}
                            className={`text-sm px-2 py-1 rounded-md border outline-none ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'bg-white border-gray-300 text-slate-800'}`}
                          />
                          <button
                            onClick={() => saveCommentEdit(comment._id)}
                            className="text-[11px] px-2 py-1 rounded-full bg-blue-600 text-white"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditingCommentText('');
                            }}
                            className={`text-[11px] px-2 py-1 rounded-full ${isDark ? 'bg-[#1a1a1a] text-gray-200' : 'bg-gray-100 text-slate-700'}`}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <p className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{comment.text}</p>
                      )}
                      <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        {new Date(comment.timestamp).toLocaleString()}
                      </p>
                      {isOwnComment(comment) && editingCommentId !== comment._id && (
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => startCommentEdit(comment)}
                            className={`text-[11px] px-2 py-1 rounded-full ${isDark ? 'bg-[#1a1a1a] text-gray-200' : 'bg-gray-100 text-slate-700'}`}
                            title="Edit comment"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => deleteComment(comment._id)}
                            className="text-[11px] px-2 py-1 rounded-full bg-red-600 text-white"
                            title="Delete comment"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleLikeComment(comment._id)}
                      className={`text-sm px-3 py-1 rounded-full transition ${isDark ? 'bg-[#1a1a1a] text-gray-200 hover:bg-[#252525]' : 'bg-gray-100 text-slate-700 hover:bg-gray-200'}`}
                    >
                      {includesUser(comment.likes) ? '❤️' : '🤍'} {comment.likes?.length || 0}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => comment.likes?.length && openUsersModal('Comment liked by', comment.likes)}
                    disabled={!comment.likes?.length}
                    className={`mt-2 text-xs ${comment.likes?.length ? 'underline underline-offset-2' : ''} ${isDark ? 'text-gray-400 disabled:text-gray-600' : 'text-gray-600 disabled:text-gray-400'}`}
                  >
                    {formatLikedByText(comment.likes)}
                  </button>

                  {comment.replies?.length > 0 && (
                    <div className="mt-3 pl-4 border-l-2 border-gray-300 space-y-2">
                      {comment.replies.map((reply) => (
                        <div key={reply._id} className={`rounded-md p-2 ${isDark ? 'bg-[#141414]' : 'bg-gray-50'}`}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className={`text-xs font-semibold ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>{getUserName(reply.user)}</p>
                              <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{reply.text}</p>
                              <p className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                                {new Date(reply.timestamp).toLocaleString()}
                              </p>
                            </div>
                            <button
                              onClick={() => handleLikeReply(comment._id, reply._id)}
                              className={`text-xs px-2 py-1 rounded-full transition ${isDark ? 'bg-[#1f1f1f] text-gray-200 hover:bg-[#292929]' : 'bg-gray-100 text-slate-700 hover:bg-gray-200'}`}
                            >
                              {includesUser(reply.likes) ? '❤️' : '🤍'} {reply.likes?.length || 0}
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => reply.likes?.length && openUsersModal('Reply liked by', reply.likes)}
                            disabled={!reply.likes?.length}
                            className={`mt-1 text-[11px] ${reply.likes?.length ? 'underline underline-offset-2' : ''} ${isDark ? 'text-gray-400 disabled:text-gray-600' : 'text-gray-600 disabled:text-gray-400'}`}
                          >
                            {formatLikedByText(reply.likes)}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Reply to this comment..."
                      value={replyInputs[comment._id] || ''}
                      onChange={(e) => setReplyInputs((prev) => ({ ...prev, [comment._id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && handleReplySubmit(comment._id)}
                      className={`flex-1 text-sm px-3 py-2 rounded-lg border outline-none ${isDark ? 'bg-[#1a1a1a] border-gray-700 text-white' : 'bg-white border-gray-300'}`}
                    />
                    <button
                      onClick={() => handleReplySubmit(comment._id)}
                      disabled={submittingReplyFor === comment._id}
                      className="px-3 py-2 rounded-lg text-sm bg-blue-600 text-white hover:bg-blue-700 transition disabled:opacity-60"
                    >
                      {submittingReplyFor === comment._id ? 'Sending...' : 'Reply'}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'}`}>No comments yet.</p>
            )}
          </div>
        </div>
      </div>

      {usersModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-2xl shadow-xl overflow-hidden ${isDark ? 'bg-[#101010] border border-gray-800' : 'bg-white'}`}>
            <div className={`px-4 py-3 flex items-center justify-between border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{usersModal.title}</h3>
              <button
                type="button"
                onClick={() => setUsersModal({ open: false, title: '', users: [] })}
                className={`text-sm px-2 py-1 rounded ${isDark ? 'text-gray-300 hover:bg-[#1a1a1a]' : 'text-slate-700 hover:bg-gray-100'}`}
              >
                Close
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {usersModal.users.length ? (
                usersModal.users.map((modalUser) => (
                  <div
                    key={modalUser._id}
                    className={`px-4 py-3 border-b last:border-b-0 ${isDark ? 'border-gray-800 text-gray-200' : 'border-gray-100 text-slate-800'}`}
                  >
                    <p className="text-sm font-medium">{getUserName(modalUser)}</p>
                    <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>{modalUser.email}</p>
                  </div>
                ))
              ) : (
                <p className={`p-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>No users found.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventDetails;
