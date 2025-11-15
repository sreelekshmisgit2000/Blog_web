import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Heart } from "lucide-react";

export default function BlogList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAuthor, setFilterAuthor] = useState("");
  const [filterTag, setFilterTag] = useState("");
  const [filterPublished, setFilterPublished] = useState("");
  const [sortBy, setSortBy] = useState("-created_at");
  const [authors, setAuthors] = useState([]);
  const [tags, setTags] = useState([]);
  const navigate = useNavigate();
  const username = localStorage.getItem("username");
  const token = localStorage.getItem("access_token");

  // Fetch filter options
  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/filter-options/")
      .then((res) => {
        setAuthors(res.data.authors || []);
        setTags(res.data.tags || []);
      })
      .catch((err) => console.error(err));
  }, []);

  // Fetch posts
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      if (filterAuthor) params.append("author__username", filterAuthor);
      if (filterTag) params.append("tags__name", filterTag);
      if (filterPublished !== "") params.append("is_published", filterPublished);
      if (sortBy) params.append("ordering", sortBy);

      const queryString = params.toString();
      const url = `http://127.0.0.1:8000/api/posts/${queryString ? `?${queryString}` : ""}`;
      const res = await axios.get(url);
      const data = res.data.results ? res.data.results : res.data;
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setPosts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [searchQuery, filterAuthor, filterTag, filterPublished, sortBy]);

  const handleLike = async (postId) => {
    if (!token) {
      alert("You must be logged in to like posts.");
      navigate("/login");
      return;
    }
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/api/posts/${postId}/like/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId ? { ...post, likes_count: res.data.likes_count } : post
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to like/unlike post.");
    }
  };

  if (loading) return <p className="text-center mt-10 text-gray-500">Loading posts...</p>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">

      {/* Search & Sort */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 items-center justify-between">
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchPosts()}
            className="flex-1 border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 px-4 py-3 rounded-xl"
          />
          <button
            onClick={fetchPosts}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium"
          >
            Search
          </button>
        </div>
        <div>
          <label className="mr-2 font-medium">Sort By:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border-2 border-gray-300 px-3 py-2 rounded-xl"
          >
            <option value="-created_at">Newest</option>
            <option value="created_at">Oldest</option>
            <option value="-likes_count">Most Liked</option>
          </select>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm font-semibold mb-1">Author</label>
          <select
            value={filterAuthor}
            onChange={(e) => setFilterAuthor(e.target.value)}
            className="w-full border-2 border-gray-300 px-3 py-2 rounded-xl"
          >
            <option value="">All Authors</option>
            {authors.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Tag</label>
          <select
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            className="w-full border-2 border-gray-300 px-3 py-2 rounded-xl"
          >
            <option value="">All Tags</option>
            {tags.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Status</label>
          <select
            value={filterPublished}
            onChange={(e) => setFilterPublished(e.target.value)}
            className="w-full border-2 border-gray-300 px-3 py-2 rounded-xl"
          >
            <option value="">All</option>
            <option value="true">Published</option>
            <option value="false">Unpublished</option>
          </select>
        </div>
      </div>

      {/* Posts */}
      {posts.length === 0 && <p className="text-center text-gray-500">No posts found.</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map(post => (
          <div key={post.id} className="bg-white p-6 rounded-3xl shadow-lg border border-gray-200 hover:shadow-xl transition duration-300">
            <h2 className="text-2xl font-bold mb-2 hover:text-blue-600 transition">{post.title}</h2>
            <p className="text-gray-700 mb-4">{post.content.slice(0, 120)}...</p>
            <p className="text-sm text-gray-500 mb-4">
              <span className="font-semibold">Author:</span> {post.author} |{" "}
              <span className="font-semibold">Likes:</span> {post.likes_count || 0} |{" "}
              <span className="font-semibold">Tags:</span> {post.tags?.join(", ") || "No tags"}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleLike(post.id)}
                className="flex items-center gap-2 bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-xl font-medium transition"
              >
                <Heart size={16} /> Like
              </button>
              <Link
                to={`/post/${post.id}`}
                className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
