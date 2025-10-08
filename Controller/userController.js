const Users = require("../Model/UserModel");
const bcrypt = require("bcrypt");
const { setUser } = require("../Services/authtoken");

const getUser = async (req, res) => {
  try {
    const user = await Users.find();
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "User data empty" });
  }
};

// const createUser = async(req,res)=>{
//     try {
//         const {name,email,password} = req.body
//         const user = new Users ({name,email,password})
//         const saved = await user.save()
//         res.status(201).json({message:'User created successfully',saved})
//     } catch (error) {
//         res.status(401).json({message:'User cant be insert in database'})
//     }
// }

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;
    const updated = await Users.findByIdAndUpdate(id, {
      name,
      email,
      password,
    });
    if (!updated) {
      res.status(404).json({ message: "User not find" });
    }
    res.status(200).json({ message: "user find and updated" });
  } catch (error) {
    res.status(400).json({ message: "please enter the valid input field" });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteUser = await Users.findByIdAndDelete(id);
    if (!deleteUser) {
      res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User delete successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userdata = await Users.findOne({ email });
    if (userdata) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await Users.create({
      name,
      email,
      password: hashedPassword,
    });
    res.status(201).json({ message: "User register successfully", newUser });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Invalid UserId and Password" });
    }
    const token = setUser(user)
    const isMatch = bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(404).json({ message: "Password cant match" });
    }
    res.status(200).json({ message: "User find successfully", user:{id:user._id,name:user.name,email:user.email},token });
  } catch (error) {
    console.log(error, "error");
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { getUser, updateUser, deleteUser, registerUser, loginUser };
