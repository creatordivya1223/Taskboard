import { Router } from "express";
const router = Router();
import verifyJWT from "../middleware/auth.middleware.js";
import { createList,getLists,updateList,deleteList } from "../controller/list.controller.js";
router.route("/boards/:boardId/lists").post(verifyJWT, createList);
router.route("/boards/:boardId/lists").get(verifyJWT, getLists);
router.route("/lists/:id").patch(verifyJWT, updateList);
router.route("/lists/:id").delete(verifyJWT, deleteList);
export default router;