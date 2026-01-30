import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
  const { register } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(form);
      navigate("/"); // redirect to feed after register
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      ...styles.container,
      backgroundColor: theme === 'dark' ? '#111827' : '#f8fafc'
    }}>
      <div style={styles.card}>
        {/* Logo/Brand */}
        <div style={styles.header}>
          <div style={styles.logo}>
            <span style={{ color: '#4f46e5', fontSize: '2rem', fontWeight: 'bold' }}>C</span>
            <span style={{ color: theme === 'dark' ? '#f9fafb' : '#1f2937', fontSize: '1.5rem', fontWeight: '600' }}>onnectX</span>
          </div>
          <p style={{
            ...styles.subtitle,
            color: theme === 'dark' ? '#9ca3af' : '#6b7280'
          }}>
            Join our community! Create your account to get started.
          </p>
        </div>

        <form onSubmit={onSubmit} style={styles.form}>
          <h2 style={{
            ...styles.title,
            color: theme === 'dark' ? '#f9fafb' : '#1f2937'
          }}>
            Create Account
          </h2>

          {error && (
            <div style={{
              ...styles.errorBox,
              backgroundColor: theme === 'dark' ? '#451a1a' : '#fef2f2',
              borderColor: theme === 'dark' ? '#7f1d1d' : '#fecaca',
              color: theme === 'dark' ? '#fca5a5' : '#dc2626'
            }}>
              <span style={{ marginRight: '8px' }}>⚠️</span>
              {error}
            </div>
          )}

          <div style={styles.inputGroup}>
            <label style={{
              ...styles.label,
              color: theme === 'dark' ? '#f9fafb' : '#374151'
            }}>
              Full Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={onChange}
              style={{
                ...styles.input,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#111827'
              }}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={{
              ...styles.label,
              color: theme === 'dark' ? '#f9fafb' : '#374151'
            }}>
              Username
            </label>
            <input
              type="text"
              name="username"
              placeholder="Choose a username"
              value={form.username}
              onChange={onChange}
              style={{
                ...styles.input,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#111827'
              }}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={{
              ...styles.label,
              color: theme === 'dark' ? '#f9fafb' : '#374151'
            }}>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={onChange}
              style={{
                ...styles.input,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#111827'
              }}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={{
              ...styles.label,
              color: theme === 'dark' ? '#f9fafb' : '#374151'
            }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={form.password}
              onChange={onChange}
              style={{
                ...styles.input,
                backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                borderColor: theme === 'dark' ? '#374151' : '#d1d5db',
                color: theme === 'dark' ? '#f9fafb' : '#111827'
              }}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...styles.button,
              backgroundColor: loading ? '#9ca3af' : '#4f46e5',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? (
              <span style={styles.loadingText}>
                <span style={styles.spinner}></span>
                Creating account...
              </span>
            ) : (
              'Create Account'
            )}
          </button>

          <div style={styles.divider}>
            <span style={{
              ...styles.dividerText,
              color: theme === 'dark' ? '#6b7280' : '#9ca3af'
            }}>
              Already have an account?
            </span>
          </div>

          <Link
            to="/login"
            style={{
              ...styles.link,
              color: '#4f46e5',
              textDecoration: 'none',
              fontWeight: '600'
            }}
          >
            Sign in instead
          </Link>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
    overflow: "hidden"
  },
  header: {
    padding: "40px 32px 24px",
    textAlign: "center",
    backgroundColor: "#ffffff"
  },
  logo: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "8px"
  },
  subtitle: {
    fontSize: "14px",
    margin: "0",
    lineHeight: "1.5"
  },
  form: {
    padding: "0 32px 40px"
  },
  title: {
    fontSize: "24px",
    fontWeight: "700",
    margin: "0 0 24px 0",
    textAlign: "center"
  },
  errorBox: {
    padding: "12px 16px",
    borderRadius: "8px",
    border: "1px solid",
    fontSize: "14px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center"
  },
  inputGroup: {
    marginBottom: "20px"
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "8px"
  },
  input: {
    width: "100%",
    padding: "12px 16px",
    border: "2px solid",
    borderRadius: "8px",
    fontSize: "16px",
    transition: "border-color 0.2s, box-shadow 0.2s",
    outline: "none",
    boxSizing: "border-box"
  },
  button: {
    width: "100%",
    padding: "14px",
    border: "none",
    borderRadius: "8px",
    color: "#ffffff",
    fontSize: "16px",
    fontWeight: "600",
    marginTop: "8px",
    marginBottom: "24px",
    transition: "background-color 0.2s, transform 0.1s",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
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
  },
  divider: {
    textAlign: "center",
    margin: "16px 0"
  },
  dividerText: {
    fontSize: "14px",
    position: "relative"
  },
  link: {
    display: "block",
    textAlign: "center",
    fontSize: "14px",
    padding: "12px",
    borderRadius: "8px",
    border: "2px solid #e5e7eb",
    backgroundColor: "#f9fafb",
    transition: "all 0.2s",
    textDecoration: "none"
  }
};

export default Register;
