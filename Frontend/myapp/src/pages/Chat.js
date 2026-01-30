import { useParams } from "react-router-dom";
import { useEffect, useState, useContext, useRef } from "react";
import socket from "../socket";
import { AuthContext } from "../context/AuthContext";

const Chat = () => {
  const { id: receiverId } = useParams();
  const { user, token } = useContext(AuthContext);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  const bottomRef = useRef(null);

  // 🟢 1. FETCH CHAT HISTORY
  useEffect(() => {
    if (!receiverId || !token) return;

    const fetchMessages = async () => {
      const res = await fetch(
        `http://localhost:5000/api/messages/${receiverId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const data = await res.json();
      setMessages(data || []);
    };

    fetchMessages();
  }, [receiverId, token]);

  // 🟢 2. MARK MESSAGES AS SEEN
  useEffect(() => {
    if (!receiverId || !token) return;

    fetch(`http://localhost:5000/api/messages/seen/${receiverId}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` }
    });
  }, [receiverId, token]);

  // 🟢 3. SOCKET CONNECT + JOIN ROOM
  useEffect(() => {
    if (!user?._id || !receiverId) return;

    if (!socket.connected) socket.connect();

    const roomId = [user._id, receiverId].sort().join("_");
    socket.emit("joinRoom", { senderId: user._id, receiverId });

    const handleReceive = (msg) => {
      setMessages((prev) => {
        // 🔥 Remove temp message if exists
        const filtered = prev.filter(
          (m) =>
            !(
              m._id?.toString().startsWith("temp_") &&
              m.text === msg.text &&
              m.senderId === msg.senderId
            )
        );
        return [...filtered, msg];
      });
    };

    socket.on("receiveMessage", handleReceive);

    return () => {
      socket.off("receiveMessage", handleReceive);
    };
  }, [user?._id, receiverId]);

  // 🟢 4. AUTO SCROLL
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 🟢 5. SEND MESSAGE (OPTIMISTIC)
  const sendMessage = () => {
    if (!message.trim()) return;

    const tempMessage = {
      _id: `temp_${Date.now()}`,
      senderId: user._id,
      receiverId,
      text: message,
      createdAt: new Date()
    };

    setMessages((prev) => [...prev, tempMessage]);

    socket.emit("sendMessage", {
      senderId: user._id,
      receiverId,
      text: message
    });

    setMessage("");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center gap-3 shadow-soft">
        <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center font-semibold text-lg">
          ?
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Chat</h2>
          <p className="text-sm text-green-500">Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-transparent to-gray-50 dark:to-gray-900">
      {messages.map((msg) => {
       const isMe = msg.senderId === user._id;

    return (
      <div
        key={msg._id}
        className={`mb-4 flex ${
          isMe ? "justify-end" : "justify-start"
        } animate-slide-up`}
      >
        {/* RECEIVER MESSAGE */}
        {!isMe && (
          <div className="flex items-end gap-2 max-w-[75%]">
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-gray-400 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
             U
               </div>


            {/* Bubble */}
            <div className="bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-4 py-2 rounded-2xl rounded-bl-md shadow-medium">
              <p className="text-sm leading-snug">{msg.text}</p>

              <div className="text-[11px] mt-1 text-gray-500 dark:text-gray-400 text-right">
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </div>
            </div>
          </div>
        )}

        {/* SENDER MESSAGE */}
        {isMe && (
          <div className="max-w-[75%]">
            <div className="bg-primary-600 text-white px-4 py-2 rounded-2xl rounded-br-md shadow-medium">
              <p className="text-sm leading-snug">{msg.text}</p>

              <div className="flex items-center justify-end gap-1 text-[11px] mt-1 text-primary-200">
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                })}

                {/* Delivered / Seen placeholder */}
                <span className="text-xs">✓✓</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  })}

  <div ref={bottomRef} />
</div>


      {/* Input */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 flex gap-2">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 rounded-full border border-gray-300 dark:border-gray-600 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          placeholder="Type a message..."
        />
        <button
          onClick={sendMessage}
          className="bg-primary-600 text-white rounded-full p-3 hover:bg-primary-700 transition-colors shadow-medium"
        >
          📤
        </button>
      </div>
    </div>
  );
};

export default Chat;
