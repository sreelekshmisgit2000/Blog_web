import { useState } from "react";
import { addComment } from "../api";

export default function CommentForm({ postId, fetchComments, parentId = null }) {
  const [content, setContent] = useState("");
  const [timestamp, setTimestamp] = useState(""); // store current date/time
  const token = localStorage.getItem("access_token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Save current date/time locally
    const now = new Date();
    setTimestamp(now.toLocaleString()); // e.g., "11/15/2025, 12:30:45 PM"

    // Send comment to backend
    await addComment(
      { post: postId, content, parent: parentId },
      token
    );

    setContent("");
    fetchComments();
  };

  return (
    <div style={{ marginTop: "5px" }}>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={parentId ? "Reply..." : "Add a comment..."}
          required
        />
        <button type="submit">{parentId ? "Reply" : "Comment"}</button>
      </form>

      {/* Show timestamp if a comment was just added */}
      {timestamp && !content && (
        <p style={{ fontSize: "12px", color: "gray", marginTop: "4px" }}>
          {parentId ? "Reply posted at: " : "Comment posted at: "} {timestamp}
        </p>
      )}
    </div>
  );
}
