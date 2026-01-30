const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/User");
const upload = require("../middleware/upload");

/* ===============================
   GET LOGGED IN USER
================================ */
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/* ===============================
   SEARCH USERS  ✅ MUST BE ABOVE /:id
================================ */
router.get("/search", auth, async (req, res) => {
  try {
    const query = (req.query.q || "").trim();

    if (!query) {
      return res.json([]);
    }

    const users = await User.find({
      username: { $regex: query, $options: "i" }
    })
      .select("username name profilePic")
      .limit(10);

    res.json(users);
  } catch (err) {
    console.error("❌ SEARCH USERS ERROR:", err);
    res.status(500).json([]);
  }
});

/* ===============================
   FOLLOW / UNFOLLOW USER
================================ */
router.put("/follow/:id", auth, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user.id);

    if (!targetUser) {
      return res.status(404).json({ msg: "User not found" });
    }

    if (req.user.id === req.params.id) {
      return res.status(400).json({ msg: "You cannot follow yourself" });
    }

    const isFollowing = currentUser.following.includes(req.params.id);

    if (isFollowing) {
      currentUser.following.pull(req.params.id);
      targetUser.followers.pull(req.user.id);
    } else {
      currentUser.following.push(req.params.id);
      targetUser.followers.push(req.user.id);
    }

    await currentUser.save();
    await targetUser.save();

    res.json({ following: !isFollowing });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/* ===============================
   GET USER PROFILE BY ID
================================ */
router.get("/:id", auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("followers following", "username profilePic");

    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

/* ===============================
   UPDATE PROFILE
================================ */
router.put(
  "/me",
  auth,
  upload.single("profilePic"),
  async (req, res) => {
    try {
      const updates = {
        bio: req.body.bio || "",
        skills: req.body.skills
          ? req.body.skills.split(",").map(s => s.trim())
          : []
      };

      if (req.file) {
        updates.profilePic = req.file.path;
      }

      const user = await User.findByIdAndUpdate(
        req.user.id,
        { $set: updates },
        { new: true }
      ).select("-password");

      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ msg: "Server error" });
    }
  }
);

module.exports = router;
