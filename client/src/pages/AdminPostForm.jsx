import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast'; // ✅ import toast

function AdminForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    image: null
  });
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData((prev) => ({
      ...prev,
      image: file
    }));

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = new FormData();
    payload.append('title', formData.title);
    payload.append('description', formData.description);
    payload.append('location', formData.location);
    if (formData.image) payload.append('image', formData.image);

    const toastId = toast.loading('Posting...');
    try {
      await axios.post('http://localhost:5050/api/events', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('🎉 Event Posted Successfully!', { id: toastId });

      // Reset form
      setFormData({
        title: '',
        description: '',
        location: '',
        image: null
      });
      setPreview(null);
    } catch (err) {
      toast.error('❌ Failed to post event.', { id: toastId });
      console.error('Error uploading event:', err);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow rounded-xl">
      <h2 className="text-2xl font-semibold mb-4">Create New Event</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Fields same as before */}

        <div>
          <label className="block mb-1 font-medium">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            className="w-full border px-3 py-2 rounded"
            required
          ></textarea>
        </div>

        <div>
          <label className="block mb-1 font-medium">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full border px-3 py-2 rounded"
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full"
          />
        </div>

        {preview && (
          <div className="mt-2">
            <p className="text-sm text-gray-500">Image Preview:</p>
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-64 object-cover rounded border mt-1"
            />
          </div>
        )}

        <button
          type="submit"
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Submit
        </button>
      </form>
    </div>
  );
}

export default AdminForm;
