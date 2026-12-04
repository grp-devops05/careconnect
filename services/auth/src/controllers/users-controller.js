const User = require('../models/User');
const bcrypt = require('bcryptjs')

const getUsers = async (req, res) => {
  try {
    const users = await User.find(); // Populate author field with username and email
    res.status(200).json(users);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getUsersById = async (req, res) => {
  try {
    const users = await User.findById(req.params.id);
    if (!users) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(users);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateUsers = async (req, res) => {
  try {
    const { name, email, oldPassword, newPassword, role } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (newPassword) {
      if (newPassword.length < 8) return res.status(400).json({ message: 'Password too short' });
      user.password = newPassword;   // haché par le hook du modèle (voir ci-dessous)
    }

    if(email){
      const existEmail = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
      if(existEmail) return res.status(400).json({message: "Email already exist"});
      user.email = email || user.email;
    }

    user.name = name || user.name;

    if(req.user.id === req.params.id) {
      if(role && role !== user.role) {
        return res.status(400).json({ message: "Admin cannot change their own role" });
      }
    } else {
      user.role = role || user.role;
    }

    await user.save();
    res.status(200).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    await user.deleteOne();
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


module.exports = {
  getUsers,
  getUsersById,
  updateUsers,
  deleteUser
};
