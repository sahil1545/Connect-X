const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Message = require("./models/Message");

const app = express();
const server = http.createServer(app);

// ======================
// SOCKET STATE
// ======================
const onlineUsers = new Map(); // userId -> socketId

// ======================
// SOCKET.IO CONFIG
// ======================
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true
  }
});

// ======================
// MIDDLEWARE
// ======================
app.use(express.json());
app.use(cors());

// ======================
// API ROUTES
// ======================
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/posts", require("./routes/posts"));
app.use("/api/messages", require("./routes/messages"));

// ======================
// DATABASE
// ======================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("MongoDB Error:", err));

// ======================
// SOCKET EVENTS
// ======================
io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  // ======================
  // USER ONLINE
  // ======================
  socket.on("userOnline", (userId) => {
    if (!userId) return;

    onlineUsers.set(userId, socket.id);
    socket.userId = userId;

    // personal room (for notifications, delivered, etc.)
    socket.join(userId);

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
  });

  // ======================
  // JOIN CHAT ROOM
  // ======================
  socket.on("joinRoom", ({ senderId, receiverId }) => {
    if (!senderId || !receiverId) return;

    const roomId = [senderId, receiverId].sort().join("_");
    socket.join(roomId);

    console.log("📥 Joined room:", roomId);
  });

  // ======================
  // SEND MESSAGE
  // ======================
  socket.on("sendMessage", async ({ senderId, receiverId, text }) => {
    try {
      if (!senderId || !receiverId || !text) return;

      const message = await Message.create({
        senderId,
        receiverId,
        text,
        seen: false
      });

      const roomId = [senderId, receiverId].sort().join("_");

      // send message to both users in chat
      io.to(roomId).emit("receiveMessage", message);

      // delivered indicator (only if receiver online)
      if (onlineUsers.has(receiverId)) {
        io.to(senderId).emit("delivered", message._id);
      }
    } catch (err) {
      console.error("❌ sendMessage error:", err);
    }
  });

  // ======================
  // TYPING INDICATOR
  // ======================
  socket.on("typing", ({ senderId, receiverId }) => {
    if (!senderId || !receiverId) return;

    const roomId = [senderId, receiverId].sort().join("_");
    socket.to(roomId).emit("typing", senderId);
  });

  // ======================
  // MARK MESSAGES AS SEEN
  // ======================
  socket.on("markSeen", async ({ senderId, receiverId }) => {
    try {
      await Message.updateMany(
        {
          senderId,
          receiverId,
          seen: false
        },
        { seen: true }
      );

      const roomId = [senderId, receiverId].sort().join("_");
      io.to(roomId).emit("seen", senderId);
    } catch (err) {
      console.error("❌ markSeen error:", err);
    }
  });

  // ======================
  // DISCONNECT
  // ======================
  socket.on("disconnect", () => {
    if (socket.userId) {
      onlineUsers.delete(socket.userId);
    }

    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    console.log("🔴 Socket disconnected:", socket.id);
  });
});

// ======================
// SERVER START
// ======================
server.listen(5000, () => {
  console.log("🚀 Server running on port 5000 with Socket.io");
});
