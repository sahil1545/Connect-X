import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));

  useEffect(() => {
    if (token) {
      fetch("http://localhost:5000/api/users/me", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => setUser(data))
        .catch(() => logout());
    }
  }, [token]);

 const login = async (email, password) => {
  const res = await fetch("http://localhost:5000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("Server error");
  }

  if (!res.ok) {
    throw new Error(data.msg || "Invalid credentials");
  }

  localStorage.setItem("token", data.token);
  setToken(data.token);
  setUser(data.user);
};

const register = async (formData) => {
  const res = await fetch("http://localhost:5000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData)
  });

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("Server error");
  }

  if (!res.ok) {
    throw new Error(data.msg || "Registration failed");
  }

  localStorage.setItem("token", data.token);
  setToken(data.token);
  setUser(data.user);
};


 

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
