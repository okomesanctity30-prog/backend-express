import express from "express";
import * as userController from "../controller/user.controller.js";
import authMiddleware from "../middleware/authenticate.js";

const router = express.Router();

router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);
router.delete("/logout", authMiddleware, userController.logoutuser);
router.put("/change-password", authMiddleware, userController.changePassword);

export default router;
