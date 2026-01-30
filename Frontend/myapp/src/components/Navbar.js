import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { FiMessageCircle } from "react-icons/fi";


const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 h-16 px-6 flex justify-between items-center">
      {/* LOGO */}
      <div className="flex items-center">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white hover:text-primary-600 transition-colors cursor-pointer" onClick={() => navigate("/")}>
          Connect<span className="text-primary-600">X</span>
        </h3>
      </div>

      {/* LINKS */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-full border-none cursor-pointer text-lg transition-colors bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>

        {!user ? (
          <>
            <NavLink to="/login" className="text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors px-3 py-2 rounded-md">
              Login
            </NavLink>

            <NavLink to="/register" className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors">
              Register
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400"
                }`
              }
            >
              Feed
            </NavLink>

            {/* ✅ DISCOVER */}
            <NavLink
              to="/discover"
              className={({ isActive }) =>
                `px-3 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400"
                }`
              }
            >
              Discover
            </NavLink>

            <NavLink
             to="/chats"
              className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              title="Messages"
               >
                    <FiMessageCircle size={20} />
             </NavLink>


            <NavLink
              to={`/profile/${user._id}`}
              className={({ isActive }) =>
                `px-3 py-2 rounded-md transition-colors ${
                  isActive
                    ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-semibold"
                    : "text-gray-700 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400"
                }`
              }
            >
              Profile
            </NavLink>

            {/* Avatar instead of username */}
            {user.profilePic ? (
              <img
                src={user.profilePic}
                alt="avatar"
                className="w-8 h-8 rounded-full object-cover cursor-pointer"
                onClick={() => navigate(`/profile/${user._id}`)}
                title={user.username}
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-semibold text-sm cursor-pointer"
                onClick={() => navigate(`/profile/${user._id}`)}
                title={user.username}
              >
                {user.username[0].toUpperCase()}
              </div>
            )}

            <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
