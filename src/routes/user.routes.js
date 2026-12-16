import express from "express";
import * as userController from "../controller/user.controller.js";

const router = express.Router();

router.post("/register", userController.registerUser);
router.post("/login", userController.loginUser);

export default router;
