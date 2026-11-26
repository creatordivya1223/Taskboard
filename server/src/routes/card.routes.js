import { Router } from "express";
const router=Router();
import { createCard,getCards,updateCard ,deleteCard, moveCard} from "../controller/card.controller.js";
import verifyJWT from "../middleware/auth.middleware.js";
router.route("/lists/:listId/cards").post(verifyJWT,createCard)
router.route("/lists/:listId/cards").get(verifyJWT,getCards)
router.route("/cards/:id").patch(verifyJWT,updateCard)
router.route("/cards/:id").delete(verifyJWT,deleteCard)
router.route("/cards/:id/move").patch(verifyJWT,moveCard)

export default router