import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import socket from "../socket";
import { AuthContext } from "../context/AuthContext";

const ChatList = () => {
  const { token, user } = useContext(AuthContext);
  const [chats, setChats] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const navigate = useNavigate();

  // FETCH CHAT LIST
  useEffect(() => {
    fetch("http://localhost:5000/api/messages/inbox/list", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setChats);
  }, [token]);

  // SOCKET ONLINE STATUS
  useEffect(() => {
    if (!user?._id) return;

    socket.connect();
    socket.emit("userOnline", user._id);

    socket.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });

    return () => {
      socket.off("onlineUsers");
    };
  }, [user?._id]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4 shadow-soft">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Chats</h2>
        </div>

        <div className="space-y-2">
          {chats.map(chat => {
            const isOnline = onlineUsers.includes(chat._id);

            return (
              <div
                key={chat._id}
                onClick={() => navigate(`/chats/${chat._id}`)}
                className="bg-white dark:bg-gray-800 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer shadow-soft hover:shadow-medium animate-fade-in"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img
                      src={chat.profilePic || "/avatar.png"}
                      className="w-12 h-12 rounded-full object-cover"
                      alt=""
                    />

                    {isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 dark:text-white truncate">{chat.username}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                      {chat.lastMessage || "No messages yet"}
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 dark:text-gray-500">
                    2m
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ChatList;
