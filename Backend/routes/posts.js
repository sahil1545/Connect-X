const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const upload = require("../middleware/upload"); // 👈 Cloudinary upload
const Post = require("../models/Post");
const User = require("../models/User");



// CREATE POST (TEXT + IMAGE)
router.post("/",auth,(req, res, next) => {
    upload.single("image")(req, res, (err) => {
      if (err) {
        return res.status(400).json({
          msg: "Image upload failed",
          error: err.message
        });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      const post = await Post.create({
        userId: req.user.id,
        text: req.body?.text || "",
        image: req.file ? req.file.path : ""
      });

      res.json(post);
    } catch (err) {
      res.status(500).json({ msg: "Server error" });
    }
  }
);



// ==============================
// GET FEED
// ==============================
router.get("/feed", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const posts = await Post.find({
      userId: { $in: [...user.following, req.user.id] } // include own posts
    })
      .populate("userId", "username profilePic")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });

  }
});


// ==============================
// LIKE / UNLIKE POST
// ==============================
router.put("/like/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    const liked = post.likes.includes(req.user.id);

    if (liked) {
      post.likes = post.likes.filter(
        id => id.toString() !== req.user.id
      );
    } else {
      post.likes.push(req.user.id);
    }

    await post.save();
    res.json(post.likes);
  } catch (err) {
   res.status(500).json({ msg: "Server error" });

  }
});


// ==============================
// COMMENT ON POST
// ==============================
router.post("/comment/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    post.comments.unshift({
      userId: req.user.id,
      text: req.body.text
    });

    await post.save();
    res.json(post.comments);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });

  }
});


// ==============================
// DELETE POST
// ==============================
router.delete("/:id", auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: "Post not found" });
    }

    if (post.userId.toString() !== req.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    await post.deleteOne();
    res.json({ msg: "Post deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error" });

  }
});


// ==============================
// GET POSTS BY USER
// ==============================
router.get("/user/:id", auth, async (req, res) => {
  try {
    const posts = await Post.find({ userId: req.params.id })
      .populate("userId", "username profilePic")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });

  }
});

module.exports = router;
