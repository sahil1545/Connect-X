import { useEffect, useState, useContext, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

const Feed = () => {
  const { token } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFeed = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("http://localhost:5000/api/posts/feed", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Failed to fetch feed');
      }
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load posts. Please try again.');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchFeed();
  }, [fetchFeed]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:bg-gray-900 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Create Post Section */}
        <CreatePost onPostCreated={fetchFeed} />

        {/* Loading State */}
        {loading && (
          <div>
            {[...Array(3)].map((_, i) => (
              <div key={i} style={{
                ...styles.loadingCard,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#fff',
                borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
              }}>
                <div style={styles.loadingHeader}>
                  <div style={styles.loadingAvatar}></div>
                  <div style={styles.loadingText}></div>
                </div>
                <div style={styles.loadingContent}>
                  <div style={styles.loadingLine}></div>
                  <div style={{...styles.loadingLine, width: '75%'}}></div>
                </div>
                <div style={styles.loadingActions}>
                  <div style={styles.loadingBtn}></div>
                  <div style={styles.loadingBtn}></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div style={{
            ...styles.errorBox,
            backgroundColor: theme === 'dark' ? '#451a1a' : '#fef2f2',
            borderColor: theme === 'dark' ? '#7f1d1d' : '#fecaca',
            color: theme === 'dark' ? '#fca5a5' : '#dc2626'
          }}>
            <span style={{marginRight: '8px'}}>⚠️</span>
            <p>{error}</p>
            <button
              onClick={fetchFeed}
              style={{
                ...styles.retryBtn,
                backgroundColor: theme === 'dark' ? '#dc2626' : '#dc2626'
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Posts */}
        {!loading && !error && (
          <div>
            {posts.length === 0 ? (
              <div style={{
                ...styles.emptyState,
                color: theme === 'dark' ? '#9ca3af' : '#6b7280'
              }}>
                <div style={{fontSize: '4rem', marginBottom: '16px'}}>📭</div>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  marginBottom: '8px',
                  color: theme === 'dark' ? '#f9fafb' : '#111827'
                }}>No posts yet</h3>
                <p>Be the first to share something!</p>
              </div>
            ) : (
              posts.map(post => (
                <PostCard key={post._id} post={post} refresh={fetchFeed} />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  loadingCard: {
    border: "1px solid #e5e7eb",
    padding: "14px",
    marginBottom: "14px",
    borderRadius: "8px",
    background: "#fff"
  },
  loadingHeader: {
    display: "flex",
    alignItems: "center",
    marginBottom: "12px",
    gap: "12px"
  },
  loadingAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#e5e7eb"
  },
  loadingText: {
    height: "16px",
    width: "100px",
    background: "#e5e7eb",
    borderRadius: "4px"
  },
  loadingContent: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "12px"
  },
  loadingLine: {
    height: "16px",
    width: "100%",
    background: "#e5e7eb",
    borderRadius: "4px"
  },
  loadingActions: {
    display: "flex",
    gap: "16px"
  },
  loadingBtn: {
    height: "32px",
    width: "60px",
    background: "#e5e7eb",
    borderRadius: "4px"
  },
  errorBox: {
    border: "1px solid #fecaca",
    padding: "16px",
    borderRadius: "8px",
    marginBottom: "16px",
    background: "#fef2f2"
  },
  retryBtn: {
    marginTop: "8px",
    padding: "6px 12px",
    border: "none",
    borderRadius: "6px",
    color: "#fff",
    cursor: "pointer"
  },
  emptyState: {
    textAlign: "center",
    padding: "48px 0",
    color: "#6b7280"
  }
};

export default Feed;
