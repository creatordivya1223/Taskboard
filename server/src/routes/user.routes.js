import { Router } from "express";
import { registerUser } from "../controller/user.controller.js";
import { loginUser } from "../controller/user.controller.js";
import { logoutUser } from "../controller/user.controller.js";
import {getCurrentUser} from "../controller/user.controller.js";
import { updateUser } from "../controller/user.controller.js";
import { updateUserPassword } from "../controller/user.controller.js";
import verifyJWT  from "../middleware/auth.middleware.js";
const router = Router();

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/profile").get(verifyJWT, getCurrentUser);
router.route("/update").patch(verifyJWT, updateUser);
router.route("/update-password").patch(verifyJWT, updateUserPassword);

export default router;
