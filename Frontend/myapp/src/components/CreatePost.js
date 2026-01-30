import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const CreatePost = ({ onPostCreated }) => {
  const { token } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ IMAGE HANDLER (STABLE)
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
    }
  };

  const submitPost = async (e) => {
    e.preventDefault();
    if (!text.trim() && !image) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("text", text);
      if (image) {
        formData.append("image", image);
      }

      const res = await fetch("http://localhost:5000/api/posts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (!res.ok) {
        throw new Error("Failed to create post");
      }

      setText("");
      setImage(null);
      onPostCreated();
    } catch (err) {
      console.error("POST ERROR:", err);
      alert("Image upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submitPost}
      style={{
        ...styles.form,
        backgroundColor: theme === "dark" ? "#1f2937" : "#fff",
        borderColor: theme === "dark" ? "#374151" : "#e5e7eb"
      }}
    >
      <textarea
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={{
          ...styles.textarea,
          backgroundColor: theme === "dark" ? "#374151" : "#fff",
          borderColor: theme === "dark" ? "#4b5563" : "#d1d5db",
          color: theme === "dark" ? "#f9fafb" : "#111827"
        }}
      />

      {/* IMAGE PREVIEW */}
      {image && (
        <div style={styles.previewBox}>
          <img
            src={URL.createObjectURL(image)}
            alt="preview"
            style={styles.previewImg}
          />
          <button
            type="button"
            onClick={() => setImage(null)}
            style={styles.removeImg}
          >
            ✕
          </button>
        </div>
      )}

      <div style={styles.actions}>
        {/* IMAGE UPLOAD */}
        <label
          htmlFor="post-image"
          style={{
            ...styles.uploadBtn,
            color: theme === "dark" ? "#818cf8" : "#4f46e5"
          }}
        >
          📷 Image
        </label>

        <input
          id="post-image"
          type="file"
          accept="image/*"
          hidden
          onChange={handleImage}
        />

        <button
          type="submit"
          disabled={loading || (!text.trim() && !image)}
          style={{
            ...styles.postBtn,
            opacity: loading || (!text.trim() && !image) ? 0.5 : 1
          }}
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
};

const styles = {
  form: {
    padding: "14px",
    borderRadius: "8px",
    marginBottom: "16px",
    border: "1px solid #e5e7eb"
  },
  textarea: {
    width: "100%",
    minHeight: "80px",
    resize: "none",
    borderRadius: "6px",
    border: "1px solid #d1d5db",
    padding: "8px"
  },
  previewBox: {
    position: "relative",
    marginTop: "10px"
  },
  previewImg: {
    width: "100%",
    borderRadius: "8px"
  },
  removeImg: {
    position: "absolute",
    top: "6px",
    right: "6px",
    background: "rgba(0,0,0,0.6)",
    color: "#fff",
    border: "none",
    borderRadius: "50%",
    width: "26px",
    height: "26px",
    cursor: "pointer"
  },
  actions: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "10px"
  },
  uploadBtn: {
    cursor: "pointer",
    fontSize: "14px"
  },
  postBtn: {
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    padding: "6px 16px",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

export default CreatePost;
