// PostForm.jsx
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function PostForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [postAuthor, setPostAuthor] = useState("");
  const [timestamp, setTimestamp] = useState(""); // Timestamp for display

  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username");

  // Redirect if not logged in
  useEffect(() => {
    if (!token) {
      alert("You must be logged in to create or edit posts.");
      navigate("/login");
    }
  }, [token, navigate]);

  // Fetch post data if editing
  useEffect(() => {
    if (id) {
      setLoading(true);
      axios
        .get(`http://127.0.0.1:8000/api/posts/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setTitle(res.data.title);
          setContent(res.data.content);
          setTags(res.data.tags || []);
          setPostAuthor(res.data.author);

          // Set timestamp from backend
          if (res.data.created_at) {
            setTimestamp(new Date(res.data.created_at).toLocaleString());
          }

          // Ensure only author can edit
          if (res.data.author !== username) {
            setError("You can only edit your own posts.");
            setTimeout(() => navigate("/blog"), 2000);
          }

          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch post:", err);
          setError("Failed to load post. Please try again.");
          setLoading(false);
        });
    } else {
      // For new posts, show current time
      setTimestamp(new Date().toLocaleString());
    }
  }, [id, token, username, navigate]);

  // Add tag on Enter
  const handleTagAdd = (e) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  // Remove tag
  const handleTagRemove = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  // Submit post
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("You must be logged in to save posts.");
      setTimeout(() => navigate("/login"), 2000);
      return;
    }

    if (!title.trim() || !content.trim()) {
      setError("Title and content are required!");
      return;
    }

    if (id && postAuthor && postAuthor !== username) {
      setError("You can only edit your own posts.");
      return;
    }

    const postData = { title, content, tags: tags || [] };

    try {
      if (id) {
        await axios.put(
          `http://127.0.0.1:8000/api/posts/${id}/`,
          postData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        alert("Post updated successfully!");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/posts/",
          postData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        alert("Post created successfully!");
      }
      navigate("/blog");
    } catch (err) {
      console.error("Save error:", err);
      let errorMessage = "Error saving post.";

      if (err.response) {
        if ([401, 403].includes(err.response.status)) {
          errorMessage = "Authentication failed. Please log in again.";
          localStorage.removeItem("access_token");
          localStorage.removeItem("username");
          setTimeout(() => navigate("/login"), 2000);
        } else if (err.response.status === 404) {
          errorMessage = "Post not found.";
        } else if (err.response.status === 400) {
          errorMessage =
            err.response.data.detail ||
            (err.response.data.title
              ? `Title: ${err.response.data.title[0]}`
              : null) ||
            (err.response.data.content
              ? `Content: ${err.response.data.content[0]}`
              : null) ||
            "Invalid data. Please check your input.";
        } else if (err.response.data) {
          errorMessage =
            err.response.data.detail ||
            err.response.data.message ||
            `Server error: ${err.response.status}`;
        }
      } else if (err.request) {
        errorMessage = "Network error. Please check your connection.";
      } else {
        errorMessage = err.message || "An unexpected error occurred.";
      }

      setError(errorMessage);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="text-center mt-10">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  // Unauthorized edit
  if (id && postAuthor && postAuthor !== username) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-xl">
          <p className="font-medium">{error || "You can only edit your own posts."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 bg-white shadow-2xl rounded-3xl border border-gray-200">
      <h2 className="text-4xl font-bold text-gray-900 mb-4 text-center">
        {id ? "Edit Blog Post" : "Create New Blog Post"}
      </h2>

      {/* Timestamp */}
      {timestamp && (
        <p className="text-sm text-gray-500 mb-6 text-center">
          {id ? "Created at: " : "Current time: "} {timestamp}
        </p>
      )}

      {error && (
        <div className="mb-6 bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-xl">
          <p className="font-medium">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
        {/* Title */}
        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 mb-2">Title</label>
          <input
            type="text"
            placeholder="Enter title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition"
            required
          />
        </div>

        {/* Tags */}
        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 mb-2">Tags</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full flex items-center gap-2 text-sm"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleTagRemove(tag)}
                  className="font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            placeholder="Add tag and press Enter"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagAdd}
            className="border border-gray-300 rounded-2xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition"
          />
        </div>

        {/* Content */}
        <div className="flex flex-col">
          <label className="font-semibold text-gray-700 mb-2">Content</label>
          <textarea
            rows={8}
            placeholder="Write your post here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="border border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition resize-none"
            required
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-6 mt-6">
          <button
            type="submit"
            className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-2xl font-semibold shadow-md transition transform hover:-translate-y-1"
          >
            {id ? "Update Post" : "Create Post"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/blog")}
            className="bg-gray-400 hover:bg-gray-500 text-white px-8 py-3 rounded-2xl font-semibold shadow-md transition transform hover:-translate-y-0.5"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
