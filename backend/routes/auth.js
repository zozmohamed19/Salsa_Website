const express = require("express");
const router = express.Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Register
router.post("/register", async (req, res) => {
    const user = new User(req.body);
    await user.save();
    res.json(user);
});

// Login
router.post("/login", async (req, res) => {
    const user = await User.findOne({ phone: req.body.phone });

    if (!user) return res.status(400).send("User not found");

    const token = jwt.sign({ id: user._id }, "secretKey");

    res.json({ token, user });
});

module.exports = router;