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

const logoutuser = async (req, res) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorised: token not provided",
      });
    }

    const user = req.user;
    const findUser = await User.findById(user?.user_id);

    if (!user && !findUser) {
      return res.status(401).json({
        message: "Unauthorised: user",
      });
    }

    res
      .clearCookie("token", {
        httpOnly: true,
        secure: config.NODE_ENV === "production",
        path: "/",
      })
      .status(204)
      .json({
        message: "Logout successful",
      });
  } catch (error) {
    console.error("Logout Error", error.message);
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const user_id = req.user?.user_id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword && !newPassword) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    // Find the user by ID
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Hash the new password
    const comparePassword = await bcrypt.compare(oldPassword, user.password);

    if (!comparePassword) {
      return res.status(400).json({
        message: "Invalid old password",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const newHashedPassword = await bcrypt.hash(newPassword, salt);

    // Update the user's password
    user.password = newHashedPassword;
    await user.save();

    res.status(200).json({
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Change Password Error", error.message);
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

export { registerUser, loginUser, logoutuser, changePassword };
