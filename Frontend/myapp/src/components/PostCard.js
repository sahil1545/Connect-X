import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const PostCard = ({ post, refresh }) => {
  const { token, user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState("");
  const [shareFeedback, setShareFeedback] = useState(false);

  const isOwner =
    user && (post.userId._id === user._id || post.userId._id === user.id);

  const isLiked =
    user && post.likes.includes(user._id || user.id);

  // =====================
  // LIKE / UNLIKE
  // =====================
  const likePost = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/posts/like/${post._id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      if (!res.ok) throw new Error("Failed to like post");
      await res.json();
      refresh();
    } catch (err) {
      console.error(err);
    }
  };

  // =====================
  // DELETE POST
  // =====================
  const deletePost = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/posts/${post._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      if (!res.ok) throw new Error("Failed to delete post");
      await res.json();
      refresh();
    } catch (err) {
      console.error(err);
    }
  };

  // =====================
  // ADD COMMENT
  // =====================
  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/posts/comment/${post._id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ text: comment })
        }
      );
      if (!res.ok) throw new Error("Failed to add comment");
      await res.json();
      setComment("");
      refresh();
    } catch (err) {
      console.error(err);
    }
  };

  // =====================
  // SHARE POST ✅
  // =====================
  const sharePost = async () => {
    const postUrl = `${window.location.origin}/profile/${post.userId._id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Check this post on ConnectX",
          url: postUrl
        });
      } else {
        await navigator.clipboard.writeText(postUrl);
        setShareFeedback(true);
        setTimeout(() => setShareFeedback(false), 2000);
      }
    } catch (err) {
      console.error("Share failed:", err);
    }
  };

  return (
    <div
      style={{
        ...styles.card,
        backgroundColor: theme === "dark" ? "#1f2937" : "#fff",
        borderColor: theme === "dark" ? "#374151" : "#e5e7eb",
        color: theme === "dark" ? "#f9fafb" : "#111827"
      }}
    >
      {/* HEADER */}
      <div style={styles.header}>
        <Link
          to={`/profile/${post.userId._id}`}
          style={{
            ...styles.username,
            color: theme === "dark" ? "#f9fafb" : "#111827"
          }}
        >
          @{post.userId.username}
        </Link>

        {isOwner && (
          <button onClick={deletePost} style={styles.deleteBtn}>
            🗑
          </button>
        )}
      </div>

      {/* TEXT */}
      <p
        style={{
          ...styles.text,
          color: theme === "dark" ? "#d1d5db" : "#374151"
        }}
      >
        {post.text}
      </p>

      {/* IMAGE */}
      {post.image && (
        <img src={post.image} alt="post" style={styles.image} />
      )}

      {/* ACTIONS */}
      <div style={styles.actions}>
        <button onClick={likePost} style={styles.actionBtn}>
          {isLiked ? "❤️" : "🤍"} {post.likes.length}
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          style={styles.actionBtn}
        >
          💬 {post.comments.length}
        </button>

        <button
        onClick={sharePost}
        style={styles.actionBtn}
         title="Share post"
         >
  ➤
</button>


        {shareFeedback && (
          <span style={styles.shareFeedback}>Link copied!</span>
        )}
      </div>

      {/* COMMENTS */}
      {showComments && (
        <div
          style={{
            ...styles.commentsBox,
            borderTopColor: theme === "dark" ? "#374151" : "#e5e7eb"
          }}
        >
          {post.comments.length === 0 && (
            <p style={styles.noComments}>No comments yet</p>
          )}

          {post.comments.map((c, i) => (
            <p key={i} style={styles.comment}>
              <b>@{c.userId?.username || "user"}</b> {c.text}
            </p>
          ))}

          <form onSubmit={addComment} style={styles.commentForm}>
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              style={styles.commentInput}
            />
            <button type="submit" style={styles.commentBtn}>
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const styles = {
  card: {
    border: "1px solid #e5e7eb",
    padding: "14px",
    marginBottom: "14px",
    borderRadius: "8px"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  username: {
    fontWeight: "600",
    textDecoration: "none"
  },
  deleteBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "16px",
    color: "#ef4444"
  },
  text: {
    margin: "10px 0"
  },
  image: {
    width: "100%",
    borderRadius: "8px",
    marginTop: "8px"
  },
  actions: {
    display: "flex",
    gap: "16px",
    marginTop: "8px",
    alignItems: "center"
  },
  actionBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "15px",
    color: "#6b7280"
  },
  shareFeedback: {
    fontSize: "12px",
    color: "#10b981"
  },
  commentsBox: {
    marginTop: "10px",
    paddingTop: "10px",
    borderTop: "1px solid"
  },
  comment: {
    fontSize: "14px",
    marginBottom: "6px"
  },
  noComments: {
    fontSize: "13px",
    color: "#6b7280"
  },
  commentForm: {
    marginTop: "8px"
  },
  commentInput: {
    width: "100%",
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #d1d5db"
  },
  commentBtn: {
    marginTop: "6px",
    padding: "6px 12px",
    borderRadius: "6px",
    border: "none",
    background: "#4f46e5",
    color: "#fff",
    cursor: "pointer"
  }
};

export default PostCard;
