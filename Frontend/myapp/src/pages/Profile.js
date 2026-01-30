import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useContext, useCallback } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import PostCard from "../components/PostCard";


const Profile = () => {
  const { id } = useParams();
   const navigate = useNavigate();
  const { token, user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  
 


  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Failed to fetch profile');
      }
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error(err);
      setProfile(null);
    }
  }, [id, token]);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/posts/user/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Failed to fetch posts');
      }
      const data = await res.json();
      setPosts(data);
    } catch (err) {
      console.error(err);
      setPosts([]);
    }
  }, [id, token]);

  const isFollowing =
    profile?.followers?.some(f => f._id === user?._id);

  const toggleFollow = async () => {
    try {
      const url = isFollowing
        ? `http://localhost:5000/api/users/unfollow/${id}`
        : `http://localhost:5000/api/users/follow/${id}`;

      const res = await fetch(url, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) {
        throw new Error('Failed to toggle follow');
      }
      await res.json();
      fetchProfile();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchProfile(), fetchPosts()]).then(() =>
      setLoading(false)
    );
  }, [fetchProfile, fetchPosts]);

  if (loading) return (
    <div style={{
      ...styles.loadingContainer,
      backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb'
    }}>
      <div style={{
        ...styles.loadingCard,
        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
        borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
      }}>
        <div style={styles.loadingHeader}>
          <div style={{
            ...styles.loadingAvatar,
            backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb'
          }}></div>
          <div style={styles.loadingContent}>
            <div style={{
              ...styles.loadingLine,
              backgroundColor: theme === 'dark' ? '#4b5563' : '#e5e7eb'
            }}></div>
            <div style={{
              ...styles.loadingLine,
              width: '60%',
              backgroundColor: theme === 'dark' ? '#4b5563' : '#e5e7eb'
            }}></div>
          </div>
        </div>
        <div style={styles.loadingStats}>
          <div style={{
            ...styles.loadingStat,
            backgroundColor: theme === 'dark' ? '#4b5563' : '#e5e7eb'
          }}></div>
          <div style={{
            ...styles.loadingStat,
            backgroundColor: theme === 'dark' ? '#4b5563' : '#e5e7eb'
          }}></div>
        </div>
      </div>
    </div>
  );

  if (!profile) return (
    <div style={{
      ...styles.errorContainer,
      backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
      color: theme === 'dark' ? '#f9fafb' : '#1f2937'
    }}>
      <div style={styles.errorContent}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>👤</div>
        <h2>User not found</h2>
        <p style={{ color: theme === 'dark' ? '#9ca3af' : '#6b7280' }}>
          The user you're looking for doesn't exist.
        </p>
      </div>
    </div>
  );

  const isMutualFollow =
  profile?.followers?.some(f => f._id === user._id) &&
  profile?.following?.some(f => f._id === user._id);


  return (
    <div style={{
      ...styles.container,
      backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
      color: theme === 'dark' ? '#f9fafb' : '#1f2937'
    }}>
      {/* PROFILE HEADER */}
      <div style={{
        ...styles.headerCard,
        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
        borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
      }}>
        <div style={styles.header}>
          {profile.profilePic ? (
            <img
              src={profile.profilePic}
              alt="avatar"
              style={{
                ...styles.avatar,
                objectFit: "cover"
              }}
            />
          ) : (
            <div
              style={{
                ...styles.avatar,
                backgroundColor: theme === "dark" ? "#374151" : "#e5e7eb",
                color: theme === "dark" ? "#f9fafb" : "#1f2937"
              }}
            >
              {profile.username?.[0]?.toUpperCase()}
            </div>
          )}

          <div style={styles.profileInfo}>
            <h1
              style={{
                ...styles.name,
                color: theme === "dark" ? "#f9fafb" : "#1f2937"
              }}
            >
              {profile.name}
            </h1>

            <p
              style={{
                ...styles.username,
                color: theme === "dark" ? "#9ca3af" : "#6b7280"
              }}
            >
              @{profile.username}
            </p>

            <p
              style={{
                ...styles.bio,
                color: theme === "dark" ? "#d1d5db" : "#374151"
              }}
            >
              {profile.bio || "No bio added yet"}
            </p>

            {/* EDIT PROFILE (ONLY OWNER) */}
            {user && user._id === profile._id && (
              <Link to="/edit-profile" style={{ textDecoration: "none" }}>
                <button
                  style={{
                    marginTop: "12px",
                    padding: "6px 14px",
                    borderRadius: "6px",
                    border: "1px solid #4f46e5",
                    background: theme === "dark" ? "#1f2937" : "#fff",
                    color: "#4f46e5",
                    cursor: "pointer"
                  }}
                >
                  Edit Profile
                </button>
              </Link>
            )}

            {/* FOLLOW BUTTON */}
            {user?._id !== id && (
              <button
                onClick={toggleFollow}
                style={{
                  ...styles.followBtn,
                  backgroundColor: isFollowing ? '#ef4444' : '#4f46e5',
                  borderColor: isFollowing ? '#dc2626' : '#4338ca'
                }}
              >
                {isFollowing ? "Unfollow" : "Follow"}
              </button>
            )}

            {/* STATS */}
            <div style={styles.stats}>
              <div style={styles.stat}>
                <span style={{
                  ...styles.statNumber,
                  color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                }}>
                  {profile.followers.length}
                </span>
                <span style={{
                  ...styles.statLabel,
                  color: theme === 'dark' ? '#9ca3af' : '#6b7280'
                }}>
                  Followers
                </span>
              </div>
              <div style={styles.stat}>
                <span style={{
                  ...styles.statNumber,
                  color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                }}>
                  {profile.following.length}
                </span>
                <span style={{
                  ...styles.statLabel,
                  color: theme === 'dark' ? '#9ca3af' : '#6b7280'
                }}>
                  Following
                </span>
              </div>

              {/* ACTION BUTTONS */}
<div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
  
  {/* FOLLOW / UNFOLLOW button already here */}

  {/* MESSAGE BUTTON */}
  {user._id !== profile._id && isMutualFollow && (
    <button
      onClick={() => navigate(`/chats/${profile._id}`)}
      style={{
        background: "#4f46e5",
        color: "#fff",
        padding: "8px 16px",
        borderRadius: "6px",
        border: "none",
        cursor: "pointer"
      }}
    >
      Message
    </button>
  )}
</div>

              <div style={styles.stat}>
                <span style={{
                  ...styles.statNumber,
                  color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                }}>
                  {posts.length}
                </span>
                <span style={{
                  ...styles.statLabel,
                  color: theme === 'dark' ? '#9ca3af' : '#6b7280'
                }}>
                  Posts
                </span>
              </div>
            </div>

            {/* SKILLS */}
            {profile.skills?.length > 0 && (
              <div style={styles.skillsSection}>
                <h4 style={{
                  ...styles.skillsTitle,
                  color: theme === 'dark' ? '#f9fafb' : '#1f2937'
                }}>
                  Skills
                </h4>
                <div style={styles.skills}>
                  {profile.skills.map(skill => (
                    <span
                      key={skill}
                      style={{
                        ...styles.skill,
                        backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6',
                        color: theme === 'dark' ? '#f9fafb' : '#374151'
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* POSTS SECTION */}
      <div style={styles.postsSection}>
        <h2 style={{
          ...styles.postsTitle,
          color: theme === 'dark' ? '#f9fafb' : '#1f2937'
        }}>
          Posts
        </h2>

        {posts.length === 0 ? (
          <div style={{
            ...styles.emptyState,
            backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
            borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📝</div>
            <h3 style={{
              ...styles.emptyTitle,
              color: theme === 'dark' ? '#f9fafb' : '#1f2937'
            }}>
              No posts yet
            </h3>
            <p style={{
              ...styles.emptyText,
              color: theme === 'dark' ? '#9ca3af' : '#6b7280'
            }}>
              {user?._id === id ? "Share your first post!" : "This user hasn't posted anything yet."}
            </p>
          </div>
        ) : (
          <div style={styles.postsGrid}>
            {posts.map(post => (
              <PostCard key={post._id} post={post} refresh={fetchPosts} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    padding: "20px",
    maxWidth: "1000px",
    margin: "0 auto"
  },
  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px"
  },
  loadingCard: {
    width: "100%",
    maxWidth: "800px",
    padding: "32px",
    borderRadius: "16px",
    border: "1px solid"
  },
  loadingHeader: {
    display: "flex",
    gap: "24px",
    alignItems: "center",
    marginBottom: "24px"
  },
  loadingAvatar: {
    width: "120px",
    height: "120px",
    borderRadius: "50%"
  },
  loadingContent: {
    flex: 1
  },
  loadingLine: {
    height: "20px",
    borderRadius: "4px",
    marginBottom: "12px"
  },
  loadingStats: {
    display: "flex",
    gap: "32px"
  },
  loadingStat: {
    height: "40px",
    width: "80px",
    borderRadius: "8px"
  },
  errorContainer: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px"
  },
  errorContent: {
    textAlign: "center",
    padding: "40px",
    borderRadius: "16px",
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    maxWidth: "400px",
    width: "100%"
  },
  headerCard: {
    borderRadius: "16px",
    padding: "32px",
    marginBottom: "32px",
    border: "1px solid"
  },
  header: {
    display: "flex",
    gap: "32px",
    alignItems: "flex-start"
  },
  avatar: {
  width: "80px",
  height: "80px",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "32px",
  fontWeight: "bold",
  overflow: "hidden"
},

  profileInfo: {
    flex: 1
  },
  name: {
    fontSize: "32px",
    fontWeight: "700",
    margin: "0 0 8px 0"
  },
  username: {
    fontSize: "18px",
    margin: "0 0 16px 0",
    fontWeight: "500"
  },
  bio: {
    fontSize: "16px",
    lineHeight: "1.5",
    margin: "0 0 20px 0"
  },
  followBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "2px solid",
    color: "#fff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "24px",
    transition: "all 0.2s"
  },
  stats: {
    display: "flex",
    gap: "32px",
    marginBottom: "24px"
  },
  stat: {
    textAlign: "center"
  },
  statNumber: {
    fontSize: "24px",
    fontWeight: "700",
    display: "block"
  },
  statLabel: {
    fontSize: "14px",
    fontWeight: "500"
  },
  skillsSection: {
    marginTop: "24px"
  },
  skillsTitle: {
    fontSize: "18px",
    fontWeight: "600",
    margin: "0 0 12px 0"
  },
  skills: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap"
  },
  skill: {
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "14px",
    fontWeight: "500"
  },
  postsSection: {
    marginTop: "32px"
  },
  postsTitle: {
    fontSize: "24px",
    fontWeight: "700",
    margin: "0 0 24px 0"
  },
  emptyState: {
    textAlign: "center",
    padding: "60px 32px",
    borderRadius: "16px",
    border: "1px solid"
  },
  emptyTitle: {
    fontSize: "20px",
    fontWeight: "600",
    margin: "16px 0 8px 0"
  },
  emptyText: {
    fontSize: "16px",
    margin: "0"
  },
  postsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  }
};

export default Profile;

