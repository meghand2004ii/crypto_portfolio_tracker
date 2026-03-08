const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const signup = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400).json({ message: "Name, email, and password are required" });
    return;
  }

  try {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400).json({ message: "User already exists" });
      return;
    }

    const user = await User.create({
      name,
      email,
      password
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to register user" });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required" });
    return;
  }

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      res.status(401).json({ message: "Invalid credentials" });
      return;
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to authenticate user" });
  }
};

const updateProfile = async (req, res) => {
  const { name, currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    if (name !== undefined) {
      const nextName = String(name).trim();
      if (!nextName) {
        res.status(400).json({ message: "Username cannot be empty" });
        return;
      }
      user.name = nextName;
    }

    if (newPassword !== undefined && newPassword !== "") {
      if (!currentPassword) {
        res.status(400).json({ message: "Current password is required to set a new password" });
        return;
      }

      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        res.status(401).json({ message: "Current password is incorrect" });
        return;
      }

      if (String(newPassword).length < 6) {
        res.status(400).json({ message: "New password must be at least 6 characters" });
        return;
      }

      user.password = newPassword;
    }

    await user.save();

    res.json({
      message: "Profile updated",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update profile" });
  }
};

module.exports = {
  signup,
  login,
  updateProfile
};
