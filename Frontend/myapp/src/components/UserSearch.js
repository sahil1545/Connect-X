import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const UserSearch = () => {
  const { token, user } = useContext(AuthContext);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/users/search?q=${query}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await res.json();
        setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Search error", err);
        setResults([]);
      }
    };

    fetchUsers();
  }, [query, token]);

  const toggleFollow = async (id) => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/users/follow/${id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await res.json();

      setResults((prev) =>
        prev.map((u) =>
          u._id === id ? { ...u, isFollowing: data.following } : u
        )
      );
    } catch (err) {
      console.error("Follow error", err);
    }
  };

  return (
    <div style={styles.container}>
      <h2>Discover Users</h2>

      <input
        placeholder="Search username..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={styles.input}
      />

      {results.map((u) => (
        <div key={u._id} style={styles.card}>
          <div
            style={styles.userInfo}
            onClick={() => navigate(`/profile/${u._id}`)}
          >
            <strong>@{u.username}</strong>
            <p>{u.name}</p>
          </div>

          {u._id !== user._id && (
            <button
              onClick={() => toggleFollow(u._id)}
              style={{
                ...styles.followBtn,
                background: u.isFollowing ? "#ef4444" : "#4f46e5"
              }}
            >
              {u.isFollowing ? "Unfollow" : "Follow"}
            </button>
          )}
        </div>
      ))}

      {query && results.length === 0 && (
        <p style={{ marginTop: 10 }}>No users found</p>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "600px",
    margin: "40px auto"
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "20px",
    borderRadius: "6px",
    border: "1px solid #ccc"
  },
  card: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    marginBottom: "10px",
    cursor: "pointer"
  },
  userInfo: {
    cursor: "pointer"
  },
  followBtn: {
    color: "#fff",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

export default UserSearch;
