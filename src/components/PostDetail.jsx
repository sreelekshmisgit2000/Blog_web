// PostDetail.jsx
import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Edit, Trash2, Save, X, Loader2 } from "lucide-react";

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingPost, setEditingPost] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [commentContent, setCommentContent] = useState("");
  const [editingComment, setEditingComment] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [replyingTo, setReplyingTo] = useState(null); // comment id
  const [deletingPost, setDeletingPost] = useState(false);
  const [updatingPost, setUpdatingPost] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");
  const username = localStorage.getItem("username");

  // Fetch post
  const fetchPost = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/posts/${id}/`);
      setPost(res.data);
      setPostTitle(res.data.title);
      setPostContent(res.data.content);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, []);

  // Like/Unlike
  const handleLike = async () => {
    if (!token) return alert("Login to like posts.");
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/api/posts/${id}/like/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPost(prev => ({
        ...prev,
        likes_count:
          res.data.status === "liked"
            ? prev.likes_count + 1
            : prev.likes_count - 1,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  // Add/Edit Comment
  const handleCommentSubmit = async e => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    if (!token) return alert("Login to comment.");

    try {
      if (editingComment) {
        await axios.put(
          `http://127.0.0.1:8000/api/comments/${editingComment}/`,
          { content: commentContent },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setEditingComment(null);
      } else {
        await axios.post(
          `http://127.0.0.1:8000/api/comments/`,
          { content: commentContent, post: post.id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      setCommentContent("");
      fetchPost();
    } catch (err) {
      console.error(err);
    }
  };

  // Reply to comment
  const handleReplySubmit = async (e, parentId) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    if (!token) return alert("Login to reply.");

    try {
      await axios.post(
        `http://127.0.0.1:8000/api/comments/`,
        { content: replyContent, post: post.id, parent: parentId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReplyContent("");
      setReplyingTo(null);
      fetchPost();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditComment = (id, content) => {
    setEditingComment(id);
    setCommentContent(content);
  };

  const handleDeleteComment = async id => {
    if (!window.confirm("Are you sure you want to delete this comment?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/comments/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchPost();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Post
  const handleDeletePost = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    setDeletingPost(true);
    setError("");
    try {
      await axios.delete(`http://127.0.0.1:8000/api/posts/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate("/blog");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete post.");
      console.error(err);
    } finally {
      setDeletingPost(false);
    }
  };

  // Update Post
  const handleUpdatePost = async () => {
    if (!postTitle.trim() || !postContent.trim()) {
      setError("Title and content are required");
      return;
    }
    setUpdatingPost(true);
    setError("");
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/posts/${id}/`,
        { title: postTitle, content: postContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditingPost(false);
      fetchPost();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update post.");
      console.error(err);
    } finally {
      setUpdatingPost(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingPost(false);
    setError("");
    setPostTitle(post?.title || "");
    setPostContent(post?.content || "");
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (!post) return <p className="text-center mt-10">Post not found.</p>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Error */}
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-xl">
          <p className="font-medium">{error}</p>
        </div>
      )}

      {/* Post */}
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
        {!editingPost ? (
          <>
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-2">{post.title}</h2>
                <p className="text-gray-700 mb-4 whitespace-pre-wrap">{post.content}</p>
                <p className="text-sm text-gray-500 mb-4">
                  <strong>Author:</strong> {post.author} &nbsp;|&nbsp;
                  <strong>Created:</strong> {new Date(post.created_at).toLocaleString()} &nbsp;|&nbsp;
                  <strong>Updated:</strong> {new Date(post.updated_at).toLocaleString()} &nbsp;|&nbsp;
                  <strong>Likes:</strong> {post.likes_count} &nbsp;|&nbsp;
                  <strong>Tags:</strong> {post.tags.join(", ")}
                </p>
              </div>
              {post.author === username && (
                <div className="flex flex-col gap-2 ml-4">
                  <button
                    onClick={() => setEditingPost(true)}
                    className="bg-yellow-400 hover:bg-yellow-500 px-4 py-2 rounded-xl font-semibold shadow-md flex items-center gap-2"
                  >
                    <Edit size={18} /> Edit
                  </button>
                  <button
                    onClick={handleDeletePost}
                    disabled={deletingPost}
                    className="bg-red-500 hover:bg-red-600 disabled:bg-red-300 px-4 py-2 text-white rounded-xl flex items-center gap-2 disabled:cursor-not-allowed"
                  >
                    {deletingPost ? (
                      <>
                        <Loader2 size={18} className="animate-spin" /> Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 size={18} /> Delete
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
            <div className="flex gap-4 mt-4">
              <button
                onClick={handleLike}
                className="bg-blue-600 hover:bg-blue-700 px-5 py-2 text-white rounded-xl font-semibold"
              >
                Like / Unlike
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-2xl font-bold mb-4">Edit Post</h3>
            <div className="space-y-4">
              <input
                type="text"
                value={postTitle}
                onChange={e => setPostTitle(e.target.value)}
                placeholder="Enter post title"
                className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 px-4 py-3 rounded-xl"
              />
              <textarea
                value={postContent}
                onChange={e => setPostContent(e.target.value)}
                rows={6}
                className="w-full border-2 border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 px-4 py-3 rounded-xl"
                placeholder="Enter post content"
              />
              <div className="flex gap-4">
                <button
                  onClick={handleUpdatePost}
                  disabled={updatingPost}
                  className="bg-green-500 hover:bg-green-600 disabled:bg-green-300 px-6 py-2 text-white rounded-xl flex items-center gap-2 disabled:cursor-not-allowed"
                >
                  {updatingPost ? (
                    <>
                      <Loader2 size={18} className="animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} /> Save Changes
                    </>
                  )}
                </button>
                <button
                  onClick={handleCancelEdit}
                  className="bg-gray-200 hover:bg-gray-300 px-6 py-2 rounded-xl flex items-center gap-2"
                >
                  <X size={18} /> Cancel
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Comments Section */}
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 space-y-6">
        <h3 className="text-2xl font-bold mb-4">Comments</h3>
        {post.comments.length === 0 && <p className="text-gray-500">No comments yet.</p>}

        {post.comments.map(comment => (
          <div key={comment.id} className="border p-6 rounded-2xl bg-gray-50">
            <p className="text-sm text-gray-500 mb-3">
              <strong>{comment.user}</strong> • <em>{new Date(comment.updated_at).toLocaleString()}</em>
            </p>
            <p className="text-gray-700 mb-4 text-lg">{comment.content}</p>

            {/* Comment Actions */}
            {comment.user === username && (
              <div className="flex gap-3 mb-4">
                <button
                  onClick={() => handleEditComment(comment.id, comment.content)}
                  className="bg-yellow-400 hover:bg-yellow-500 px-4 py-2 rounded-xl text-white font-semibold shadow-md transition transform hover:-translate-y-0.5"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-xl text-white font-semibold shadow-md transition transform hover:-translate-y-0.5"
                >
                  Delete
                </button>
              </div>
            )}

            {/* Reply Button */}
            {token && (
              <button
                onClick={() => setReplyingTo(comment.id)}
                className="text-blue-600 text-sm hover:underline mb-4"
              >
                Reply
              </button>
            )}

            {/* Replies */}
            {comment.replies.map(reply => (
              <div key={reply.id} className="ml-8 border-l-2 pl-4 mt-2">
                <p className="text-sm text-gray-500 mb-1">
                  <strong>{reply.user}</strong> • <em>{new Date(reply.updated_at).toLocaleString()}</em>
                </p>
                <p className="text-gray-700 mb-2">{reply.content}</p>
              </div>
            ))}

            {/* Reply Form */}
            {replyingTo === comment.id && (
              <form onSubmit={e => handleReplySubmit(e, comment.id)} className="mt-3 flex gap-3">
                <input
                  type="text"
                  value={replyContent}
                  onChange={e => setReplyContent(e.target.value)}
                  placeholder="Write a reply..."
                  className="flex-1 border px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-semibold transition"
                >
                  Reply
                </button>
              </form>
            )}
          </div>
        ))}

        {/* Add Comment */}
        <form onSubmit={handleCommentSubmit} className="mt-6 space-y-3">
          <textarea
            value={commentContent}
            onChange={e => setCommentContent(e.target.value)}
            placeholder="Write a comment..."
            rows={4}
            className="w-full border px-4 py-3 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500 text-lg"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-semibold shadow-md transition"
          >
            {editingComment ? "Update Comment" : "Add Comment"}
          </button>
        </form>
      </div>
    </div>
  );
}
