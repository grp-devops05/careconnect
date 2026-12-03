const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
  try {

    const { name, email, password, role } = req.body;

    if(!name || !email || !password || !role) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    if(password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long" });
    }

    const existingUser = await User.findOne({ email });
    if(existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // const hash = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password,
      role
    });

    await newUser.save();

//remove password from the response
    const objectToReturn = newUser.toObject();
    delete objectToReturn.password;

    res.status(201).json({ message: "User registered successfully", user: objectToReturn });
  } catch (error) {
    res.status(500).json({ message: "Error registering user", error: error.message });
  }
}

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }
    const user = await User.findOne({ email });

    if(!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

    const objectToReturn = user.toObject();
    delete objectToReturn.password;
    res.status(200).json({ message: "User logged in successfully", user: objectToReturn, token });
  } catch (error) {
    res.status(500).json({ message: "Error logging in user", error: error.message });
  }
}

const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching user" });
  }
};

module.exports = {register, login, me}
