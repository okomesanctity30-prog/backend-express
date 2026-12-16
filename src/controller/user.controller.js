import user from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import config from "../helpers/config.js";

// Register User
const registerUser = async (req, res) => {
  try {
    // extract user information
    const { username, email, password } = req.body;

    // Check if the user is already existing
    const checkExistingUser = await User.findOne({
      $or: [{ username }, { email }],
    });

    if (checkExistingUser) {
      return res.status(400).json({
        message: "User with this username or email already exist",
      });
    } else {
      // hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      //   create user

      const user = await User.create({
        username: username,
        email: email,
        password: hashedPassword,
      });

      res.status(201).json({
        message: "User created successfully",
        data: {
          username: user.username,
          email: user.email,
          role: user.role,
        },
      });
    }
    checkExistingUser;
  } catch (error) {
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Provide login credentials",
      });
    }

    // Find the user by email
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "Invalid login credentials",
      });
    }

    // Check if the password is correct
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Invalid login credentials",
      });
    } else {
      // Generate a token
      const token = jwt.sign(
        { user_id: user._id, email: user.email, role: user.role },
        config.JWT_SECRET_KEY,
        { expiresIn: "1d" },
      );

      // set token to cookie
      return res
        .cookie("token", token, {
          httpOnly: true,
          secure: config.NODE_ENV === "production",
          path: "/",
          maxAge: 24 * 60 * 60 * 1000, // 1 day
        })
        .status(200)
        .json({
          message: "Login successful",
          data: {
            username: user.username,
            email: user.email,
            role: user.role,
          },
        });
    }
  } catch (error) {
    console.error("Error during login:", error);
    return res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

export { registerUser, loginUser };
