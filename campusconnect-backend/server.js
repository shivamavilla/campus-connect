import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import jwt from 'jsonwebtoken';
import authRoutes from './routes/auth.js';
import User from './models/User.js';

dotenv.config();
const app = express();

// __dirname setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Authentication Middleware
const verifyAdminToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided. Admin access required.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey');
    
    // Check if user is admin
    if (decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized: Admin access required.' });
    }

    req.user = decoded; // Attach user info to request
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided.' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkey');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Multer config
const storage = multer.diskStorage({
  destination: path.join(__dirname, 'uploads'),
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
const upload = multer({ storage });
const optionalSingleImageUpload = (req, res, next) => {
  if (req.is('multipart/form-data')) {
    return upload.single('image')(req, res, next);
  }
  return next();
};
const optionalSingleProfileUpload = (req, res, next) => {
  if (req.is('multipart/form-data')) {
    return upload.single('profilePicture')(req, res, next);
  }
  return next();
};

const deleteUploadedImageIfExists = async (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const filename = imagePath.replace('/uploads/', '');
  const fullPath = path.join(__dirname, 'uploads', filename);
  try {
    await fs.unlink(fullPath);
  } catch {
    // Ignore missing files
  }
};

const formatUserProfilePayload = (userDoc) => ({
  id: userDoc._id,
  role: userDoc.role,
  email: userDoc.email,
  name: userDoc.name || '',
  username: userDoc.username || '',
  fullName: userDoc.fullName || userDoc.name || '',
  bio: userDoc.bio || '',
  website: userDoc.website || '',
  category: userDoc.category || '',
  profilePicture: userDoc.profilePicture || '',
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB connected'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Event Schema with likes and comments
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' },
  location: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // ❤️ Likes
  comments: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      text: String,
      timestamp: { type: Date, default: Date.now },
      likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      replies: [
        {
          user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          text: String,
          timestamp: { type: Date, default: Date.now },
          likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        }
      ]
    }
  ]
});

const Event = mongoose.model('Event', eventSchema);

const populateEventDetails = (query) => query
  .populate('likes', 'name email username fullName profilePicture')
  .populate('comments.user', 'name email username fullName profilePicture')
  .populate('comments.likes', 'name email username fullName profilePicture')
  .populate('comments.replies.user', 'name email username fullName profilePicture')
  .populate('comments.replies.likes', 'name email username fullName profilePicture');

// ========== Routes ==========

// ✅ Create Event (ADMIN ONLY)
app.post('/api/events', verifyAdminToken, upload.single('image'), async (req, res) => {
  try {
    const { title, description, location } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';
    const newEvent = new Event({ title, description, location, image });
    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ✅ Update Event (ADMIN ONLY)
app.put('/api/events/:id', verifyAdminToken, optionalSingleImageUpload, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const { title, description, location, date } = req.body;
    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (location !== undefined) event.location = location;
    if (date !== undefined && date !== '') {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date format' });
      }
      event.date = parsedDate;
    }

    if (req.file) {
      const oldImage = event.image;
      event.image = `/uploads/${req.file.filename}`;
      await deleteUploadedImageIfExists(oldImage);
    }

    await event.save();
    res.json(event);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ✅ Delete Event (ADMIN ONLY)
app.delete('/api/events/:id', verifyAdminToken, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    await deleteUploadedImageIfExists(event.image);
    res.json({ message: 'Event deleted successfully', eventId: event._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get All Events
app.get('/api/events', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: -1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get Event by ID
app.get('/api/events/:id', async (req, res) => {
  try {
    const event = await populateEventDetails(Event.findById(req.params.id));
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Like / Unlike Event
app.put('/api/events/:id/like', verifyToken, async (req, res) => {
  const userId = req.user.id;
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const alreadyLiked = event.likes.some((id) => String(id) === String(userId));
    if (alreadyLiked) {
      event.likes.pull(userId); // remove like
    } else {
      event.likes.push(userId); // add like
    }

    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.json({ likes: updatedEvent.likes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Comment on Event
app.post('/api/events/:id/comment', verifyToken, async (req, res) => {
  const { text } = req.body;
  const userId = req.user.id;

  if (!text || !userId) {
    return res.status(400).json({ error: 'Comment text and userId are required.' });
  }

  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const newComment = { user: userId, text, timestamp: new Date(), likes: [], replies: [] };
    event.comments.push(newComment);
    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.status(201).json(updatedEvent.comments);
  } catch (err) {
    console.error('Comment error:', err);
    res.status(500).json({ error: 'Failed to post comment' });
  }
});

// ✅ Get Logged-In Profile (USER OR ADMIN)
app.get('/api/profile/me', verifyToken, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id).select('-password');
    if (!currentUser) return res.status(404).json({ error: 'User not found' });
    res.json(formatUserProfilePayload(currentUser));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Update Logged-In Profile (USER OR ADMIN)
app.patch('/api/profile/me', verifyToken, optionalSingleProfileUpload, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ error: 'User not found' });

    const { username, fullName, bio, website, category } = req.body;

    if (username !== undefined) {
      const normalizedUsername = username.trim().toLowerCase();
      if (!/^[a-z0-9._]{3,30}$/.test(normalizedUsername)) {
        return res.status(400).json({
          error: 'Username must be 3-30 chars and use only letters, numbers, dot, underscore.',
        });
      }

      const existingUsername = await User.findOne({
        username: normalizedUsername,
        _id: { $ne: currentUser._id },
      });
      if (existingUsername) {
        return res.status(409).json({ error: 'Username already taken' });
      }

      currentUser.username = normalizedUsername;
    }

    if (fullName !== undefined) {
      currentUser.fullName = fullName.trim();
      currentUser.name = fullName.trim() || currentUser.name;
    }

    if (bio !== undefined) {
      const trimmedBio = bio.trim();
      if (trimmedBio.length > 150) {
        return res.status(400).json({ error: 'Bio cannot exceed 150 characters.' });
      }
      currentUser.bio = trimmedBio;
    }

    if (website !== undefined) {
      const trimmedWebsite = website.trim();
      if (trimmedWebsite) {
        try {
          const parsed = new URL(trimmedWebsite.startsWith('http') ? trimmedWebsite : `https://${trimmedWebsite}`);
          currentUser.website = parsed.toString();
        } catch {
          return res.status(400).json({ error: 'Invalid website URL.' });
        }
      } else {
        currentUser.website = '';
      }
    }

    if (category !== undefined) {
      currentUser.category = category.trim();
    }

    if (req.file) {
      const oldProfilePicture = currentUser.profilePicture;
      currentUser.profilePicture = `/uploads/${req.file.filename}`;
      await deleteUploadedImageIfExists(oldProfilePicture);
    }

    await currentUser.save();
    res.json(formatUserProfilePayload(currentUser));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Edit Comment (OWNER OR ADMIN)
app.put('/api/events/:id/comments/:commentId', verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Comment text is required.' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const comment = event.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const isOwner = String(comment.user) === String(req.user.id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Unauthorized to edit this comment' });
    }

    comment.text = text.trim();
    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.json(updatedEvent.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete Comment (OWNER OR ADMIN)
app.delete('/api/events/:id/comments/:commentId', verifyToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const comment = event.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const isOwner = String(comment.user) === String(req.user.id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Unauthorized to delete this comment' });
    }

    comment.deleteOne();
    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.json(updatedEvent.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Like / Unlike Comment
app.put('/api/events/:id/comments/:commentId/like', verifyToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const comment = event.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const userId = req.user.id;
    const alreadyLiked = comment.likes.some((id) => String(id) === String(userId));
    if (alreadyLiked) {
      comment.likes.pull(userId);
    } else {
      comment.likes.push(userId);
    }

    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.json(updatedEvent.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Reply to Comment
app.post('/api/events/:id/comments/:commentId/reply', verifyToken, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Reply text is required.' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const comment = event.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    comment.replies.push({
      user: req.user.id,
      text,
      timestamp: new Date(),
      likes: [],
    });

    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.status(201).json(updatedEvent.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Like / Unlike Reply
app.put('/api/events/:id/comments/:commentId/replies/:replyId/like', verifyToken, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const comment = event.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    const reply = comment.replies.id(req.params.replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });

    const userId = req.user.id;
    const alreadyLiked = reply.likes.some((id) => String(id) === String(userId));
    if (alreadyLiked) {
      reply.likes.pull(userId);
    } else {
      reply.likes.push(userId);
    }

    await event.save();
    const updatedEvent = await populateEventDetails(Event.findById(req.params.id));
    res.json(updatedEvent.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Test Route
app.get('/api/test', (req, res) => {
  res.json({ message: 'API running fine!' });
});

// ✅ Auth Routes
app.use('/api/auth', authRoutes);

// Start Server
const PORT = process.env.PORT || 5050;
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
