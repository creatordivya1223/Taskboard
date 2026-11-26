import { Router } from "express";
import {createBoard,getBoard, getBoards,updateBoard,deleteBoard} from "../controller/board.controller.js";

import verifyJWT from "../middleware/auth.middleware.js";

const router = Router();
router.route("/").post(verifyJWT, createBoard);
router.route("/").get(verifyJWT, getBoards);
router.route("/:id").get(verifyJWT, getBoard);
router.route("/:id").patch(verifyJWT, updateBoard);
router.route("/:id").delete(verifyJWT, deleteBoard);
export default router;