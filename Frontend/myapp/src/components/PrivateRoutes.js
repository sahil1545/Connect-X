import { Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const PrivateRoute = ({ children }) => {
  const { user, token } = useContext(AuthContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return <p style={{ textAlign: "center" }}>Loading...</p>;
  }

  return children;
};

export default PrivateRoute;
