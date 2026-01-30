import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";

const EditProfile = () => {
  const { user, token, setUser } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const [bio, setBio] = useState(user.bio || "");
  const [skills, setSkills] = useState(user.skills?.join(", ") || "");
  const [profilePic, setProfilePic] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("bio", bio);
      formData.append("skills", skills);
      if (profilePic) {
        formData.append("profilePic", profilePic);
      }

      const res = await fetch("http://localhost:5000/api/users/me", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setSuccess(true);
        setTimeout(() => navigate(`/profile/${user._id}`), 1500);
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      ...styles.container,
      backgroundColor: theme === 'dark' ? '#111827' : '#f9fafb',
      color: theme === 'dark' ? '#f9fafb' : '#1f2937'
    }}>
      <div style={{
        ...styles.card,
        backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
        borderColor: theme === 'dark' ? '#374151' : '#e5e7eb'
      }}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={{
            ...styles.title,
            color: theme === 'dark' ? '#f9fafb' : '#1f2937'
          }}>
            Edit Profile
          </h1>
          <p style={{
            ...styles.subtitle,
            color: theme === 'dark' ? '#9ca3af' : '#6b7280'
          }}>
            Update your profile information and avatar
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div style={{
            ...styles.successBox,
            backgroundColor: theme === 'dark' ? '#064e3b' : '#d1fae5',
            borderColor: theme === 'dark' ? '#065f46' : '#10b981',
            color: theme === 'dark' ? '#a7f3d0' : '#065f46'
          }}>
            <span style={{ marginRight: '8px' }}>✅</span>
            Profile updated successfully! Redirecting...
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* AVATAR SECTION */}
          <div style={styles.avatarSection}>
            <h3 style={{
              ...styles.sectionTitle,
              color: theme === 'dark' ? '#f9fafb' : '#1f2937'
            }}>
              Profile Picture
            </h3>

            <div style={styles.avatarContainer}>
              <div style={{
                ...styles.avatarPreview,
                backgroundColor: theme === 'dark' ? '#374151' : '#e5e7eb',
                color: theme === 'dark' ? '#f9fafb' : '#1f2937'
              }}>
                {profilePic ? (
                  <img
                    src={URL.createObjectURL(profilePic)}
                    alt="Preview"
                    style={styles.avatarImage}
                  />
                ) : user.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt="Current"
                    style={styles.avatarImage}
                  />
                ) : (
                  user.name?.[0]?.toUpperCase() || 'U'
                )}
              </div>

              <div style={styles.avatarControls}>
                <label style={{
                  ...styles.fileLabel,
                  backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6',
                  borderColor: theme === 'dark' ? '#4b5563' : '#d1d5db',
                  color: theme === 'dark' ? '#f9fafb' : '#374151'
                }}>
                  📷 Choose Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfilePic(e.target.files[0])}
                    style={styles.fileInput}
                  />
                </label>
                {profilePic && (
                  <button
                    type="button"
                    onClick={() => setProfilePic(null)}
                    style={{
                      ...styles.removeBtn,
                      backgroundColor: theme === 'dark' ? '#dc2626' : '#dc2626'
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* BIO SECTION */}
          <div style={styles.section}>
            <label style={{
              ...styles.label,
              color: theme === 'dark' ? '#f9fafb' : '#374151'
            }}>
              Bio
            </label>
            <textarea
              placeholder="Tell us about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              style={{
                ...styles.textarea,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#111827'
              }}
            />
            <p style={{
              ...styles.helperText,
              color: theme === 'dark' ? '#9ca3af' : '#6b7280'
            }}>
              {bio.length}/500 characters
            </p>
          </div>

          {/* SKILLS SECTION */}
          <div style={styles.section}>
            <label style={{
              ...styles.label,
              color: theme === 'dark' ? '#f9fafb' : '#374151'
            }}>
              Skills
            </label>
            <input
              type="text"
              placeholder="e.g. JavaScript, React, Node.js (comma separated)"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              style={{
                ...styles.input,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#111827'
              }}
            />
            <p style={{
              ...styles.helperText,
              color: theme === 'dark' ? '#9ca3af' : '#6b7280'
            }}>
              Separate skills with commas
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => navigate(`/profile/${user._id}`)}
              style={{
                ...styles.cancelBtn,
                backgroundColor: theme === 'dark' ? '#374151' : '#f3f4f6',
                color: theme === 'dark' ? '#f9fafb' : '#374151'
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.saveBtn,
                backgroundColor: loading ? '#9ca3af' : '#4f46e5',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? (
                <span style={styles.loadingText}>
                  <span style={styles.spinner}></span>
                  Saving...
                </span>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    padding: "20px",
    maxWidth: "600px",
    margin: "0 auto"
  },
  card: {
    borderRadius: "16px",
    padding: "32px",
    border: "1px solid",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
  },
  header: {
    textAlign: "center",
    marginBottom: "32px"
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    margin: "0 0 8px 0"
  },
  subtitle: {
    fontSize: "16px",
    margin: "0",
    lineHeight: "1.5"
  },
  successBox: {
    padding: "12px 16px",
    borderRadius: "8px",
    border: "1px solid",
    fontSize: "14px",
    marginBottom: "24px",
    display: "flex",
    alignItems: "center"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  avatarSection: {
    marginBottom: "8px"
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "600",
    margin: "0 0 16px 0"
  },
  avatarContainer: {
    display: "flex",
    alignItems: "center",
    gap: "24px"
  },
  avatarPreview: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "36px",
    fontWeight: "bold",
    overflow: "hidden",
    flexShrink: 0
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    objectFit: "cover"
  },
  avatarControls: {
    display: "flex",
    flexDirection: "column",
    gap: "12px"
  },
  fileLabel: {
    padding: "10px 16px",
    borderRadius: "8px",
    border: "2px solid",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    textAlign: "center",
    transition: "all 0.2s",
    display: "block"
  },
  fileInput: {
    display: "none"
  },
  removeBtn: {
    padding: "8px 16px",
    border: "none",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "14px",
    cursor: "pointer",
    fontWeight: "500"
  },
  section: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  label: {
    fontSize: "16px",
    fontWeight: "600"
  },
  textarea: {
    minHeight: "120px",
    padding: "12px 16px",
    border: "2px solid",
    borderRadius: "8px",
    fontSize: "16px",
    resize: "vertical",
    outline: "none",
    transition: "border-color 0.2s",
    fontFamily: "inherit"
  },
  input: {
    padding: "12px 16px",
    border: "2px solid",
    borderRadius: "8px",
    fontSize: "16px",
    outline: "none",
    transition: "border-color 0.2s",
    fontFamily: "inherit"
  },
  helperText: {
    fontSize: "14px",
    margin: "4px 0 0 0"
  },
  actions: {
    display: "flex",
    gap: "16px",
    justifyContent: "flex-end",
    marginTop: "16px"
  },
  cancelBtn: {
    padding: "12px 24px",
    border: "2px solid",
    borderRadius: "8px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  saveBtn: {
    padding: "12px 24px",
    border: "none",
    borderRadius: "8px",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "140px"
  },
  loadingText: {
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  spinner: {
    width: "16px",
    height: "16px",
    border: "2px solid #ffffff",
    borderTop: "2px solid transparent",
    borderRadius: "50%",
    animation: "spin 1s linear infinite"
  }
};

export default EditProfile;
