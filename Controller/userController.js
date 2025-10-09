const Users = require("../Model/UserModel");
const bcrypt = require("bcrypt");
const { token_Generator } = require("../Services/authtoken");

// Validation helper functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // atlist 8 character 1 upperchar, 1 special, ,1 lower ,1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

const validateName = (name) => {
  return name && name.trim().length >= 2 && name.trim().length <= 50;
};

const sanitizeInput = (input) => {
  return input.trim();
};

const getUser = async (req, res) => {
  try {
    const user = await Users.find();
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "User data empty" });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    // Validation id 
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    // Validate at least one field is provided
    if (!name && !email && !password) {
      return res.status(400).json({ message: "At least one field is required to update" });
    }

    const updateData = {};

    // Validate and sanitize name if provided
    if (name !== undefined) {
      const sanitizedName = sanitizeInput(name);
      if (!validateName(sanitizedName)) {
        return res.status(400).json({ message: "Name must be between 2 and 50 characters" });
      }
      updateData.name = sanitizedName;
    }

    // Validate email if provided
    if (email !== undefined) {
      const sanitizedEmail = sanitizeInput(email).toLowerCase();
      if (!validateEmail(sanitizedEmail)) {
        return res.status(400).json({ message: "Invalid email format" });
      }
      
      // Check if email already exists for another user
      const existingUser = await Users.findOne({ email: sanitizedEmail });
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use by another user" });
      }
      updateData.email = sanitizedEmail;
    }

    // Validate and hash password if provided
    if (password !== undefined) {
      if (!validatePassword(password)) {
        return res.status(400).json({ 
          message: "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character" 
        });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    const updated = await Users.findByIdAndUpdate(id, updateData, { new: true });
    
    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json({ message: "User updated successfully", user: { id: updated._id, name: updated.name, email: updated.email } });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ID format
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid user ID format" });
    }

    const deleteUser = await Users.findByIdAndDelete(id);
    
    if (!deleteUser) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate all fields are present
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields (name, email, password) are required" });
    }

    // Sanitize inputs
    const sanitizedName = sanitizeInput(name);
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Validate name
    if (!validateName(sanitizedName)) {
      return res.status(400).json({ message: "Name must be between 2 and 50 characters" });
    }

    // Validate email
    if (!validateEmail(sanitizedEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Validate password
    if (!validatePassword(password)) {
      return res.status(400).json({ 
        message: "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character" 
      });
    }

    ///check using exist or not
    const userdata = await Users.findOne({ email: sanitizedEmail });
    if (userdata) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new users
    const newUser = await Users.create({
      name: sanitizedName,
      email: sanitizedEmail,
      password: hashedPassword,
    });

    // Generate token
    const token = token_Generator(newUser);
    res.status(200).json({ 
      message: "Register successful", 
      user: { id: newUser._id, name: newUser.name, email: newUser.email }, 
      token 
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
  
    // Validate all fields are present
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Sanitize email
    const sanitizedEmail = sanitizeInput(email).toLowerCase();

    // Validate email format
    if (!validateEmail(sanitizedEmail)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Validate password is not empty
    if (password.trim().length === 0) {
      return res.status(400).json({ message: "Password cannot be empty" });
    }

    // Find user
    const user = await Users.findOne({ email: sanitizedEmail });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Generate token
    const token = token_Generator(user);

    res.status(200).json({ 
      message: "Login successful", 
      user: { id: user._id, name: user.name, email: user.email }, 
      token 
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { getUser, updateUser, deleteUser, registerUser, loginUser };