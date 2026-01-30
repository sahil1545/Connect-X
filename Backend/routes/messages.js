const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Message = require("../models/Message");

/**
 * GET CHAT HISTORY
 */
router.get("/:userId", auth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.user.id, receiverId: req.params.userId },
        { senderId: req.params.userId, receiverId: req.user.id }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/**
 * SAVE MESSAGE
 */
router.post("/", auth, async (req, res) => {
  try {
    const { receiverId, text } = req.body;

    const message = await Message.create({
      senderId: req.user.id,
      receiverId,
      text
    });

    res.json(message);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// GET CHAT LIST (INBOX)
router.get("/inbox/list", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find messages involving the user
    const messages = await Message.find({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    })
      .sort({ createdAt: -1 })
      .populate("senderId receiverId", "username profilePic");

    const chatMap = new Map();

    messages.forEach((msg) => {
      const otherUser =
        msg.senderId._id.toString() === userId
          ? msg.receiverId
          : msg.senderId;

      if (!chatMap.has(otherUser._id.toString())) {
        chatMap.set(otherUser._id.toString(), {
          _id: otherUser._id,
          username: otherUser.username,
          profilePic: otherUser.profilePic,
          lastMessage: msg.text,
          createdAt: msg.createdAt
        });
      }
    });

    res.json(Array.from(chatMap.values()));
  } catch (err) {
    console.error("❌ INBOX ERROR:", err);
    res.status(500).json([]);
    }
});
       

// =======================
// MARK MESSAGES AS SEEN
// =======================
router.put("/seen/:userId", auth, async (req, res) => {
  try {
    await Message.updateMany(
      {
        senderId: req.params.userId,
        receiverId: req.user.id,
        seen: false
      },
      { $set: { seen: true } }
    );

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});


module.exports = router;
