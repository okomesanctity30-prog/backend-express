import jwt from "jsonwebtoken";
import config from "../helpers/config.js";

const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorised: token not provided",
      });
    }

    const decodedToken = jwt.verify(token, config.JWT_SECRET_KEY);

    if (!decodedToken) {
      return res.status(401).json({
        message: "Invalid authentication token",
      });
    }

    const user_id = decodedToken.user_id;
    const email = decodedToken.email;
    const role = decodedToken.role;

    const user = { user_id: user_id, email: email, role: role };

    req.user = user;

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong, please try again",
    });
  }
};

export default authMiddleware;
