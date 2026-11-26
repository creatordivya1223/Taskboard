import mongoose from "mongoose";
import Board from "../models/board.model.js";
import List from "../models/list.model.js";
import Card from "../models/card.model.js";

const getOwnedBoards = async (userId, boardId) => {
  if (!mongoose.isValidObjectId(boardId)) {
    console.log("invalid boardId",boardId)
    return null;
  }
  const board = await Board.findById(boardId);
  if (!board) {
    console.log("board not found",boardId)
    return null;
  }
  if (board.owner.toString() !== userId.toString()) {
    console.log("board owner is",board.owner.toString())
    console.log("user is",userId.toString())
    return null;
  }
  return board;
};

const getOwnedLists = async (userId, listId) => {
  if (!mongoose.isValidObjectId(listId)) {
    console.log("invalid listid",listId)
    return null;
  }
  const list = await List.findById(listId);
  if(!list) {
  console.log("list is not found",listId)
  console.log(list)
  return null;
  }
  
  const board = await getOwnedBoards(userId, list.board);
  if (!board) {
    console.log("board :",list.board)
    return null;
  }
  return list;
};

const getOwnedCards = async (userId, cardId) => {
  if (!mongoose.isValidObjectId(cardId)) {
    return null;
  }
  const card = await Card.findById(cardId);
  if (!card) {
    return null;
  }
  const list = await getOwnedLists(userId, card.list);
  if (!list) {
    return null;
  }
  return card;
};

export { getOwnedBoards, getOwnedLists, getOwnedCards };
