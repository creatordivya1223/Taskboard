import Board from "../models/board.model.js";
import { getOwnedBoards } from "../utils/checkOwner.js";
import List from "../models/list.model.js";
import Card from "../models/card.model.js";

const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }
    const board = await Board.create({
      title,
      description,
      owner: req.user._id,
    });
    res
      .status(201)
      .json({ success: true, message: "Board created successfully", board });
  } catch (error) {
    console.error("Error creating board:", error);
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)
        .map((err) => err.message)
        .join(", ");
      return res.status(400).json({ success: false, message });
    }
    res.status(500).json({ success: false, message: "Error creating board" });
  }
};
const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({ owner: req.user._id }).sort({
      createdAt: 1,
    });
    res.status(200).json({ success: true, boards });
  } catch (error) {
    console.error("Error fetching boards:", error);
    res.status(500).json({ success: false, message: "Error fetching boards" });
  }
};

const getBoard = async (req, res) => {
  try {
    const board = await getOwnedBoards(req.user._id, req.params.id);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found or you do not have access",
      });
    }
    res.status(200).json({ success: true, board });
  } catch (error) {
    console.error("Error fetching board:", error);
    res.status(500).json({ success: false, message: "Error fetching board" });
  }
};

const updateBoard = async (req, res) => {
  try {
    const board = await getOwnedBoards(req.user._id, req.params.id);

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found or you do not have access",
      });
    }

    const { title, description } = req.body;
    if (title) board.title = title;
    if (description !== undefined) board.description = description;

    await board.save();
    res
      .status(200)
      .json({ success: true, message: "Board updated successfully", board });
  } catch (error) {
    console.error("Error updating board:", error);
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)
        .map((err) => err.message)
        .join(", ");
      return res.status(400).json({ success: false, message });
    }
    res.status(500).json({ success: false, message: "Error updating board" });
  }
};

// const deleteBoard = async (req, res) => {
//   try {
//     const board = await getOwnedBoards(req.user._id, req.params.id);
    
//     if(!board) {
//       return res.status(404).json({
//         success: false,
//         message: "Board not found or you do not have access",
//       });
//     }

//     // Delete all lists and cards associated with the board
//     const lists = await List.find({ board: board._id });
//     lists.map(async (list) => {
//       await Card.deleteMany({ lists: { $in: list._id } });
//     });

//     await List.deleteMany({ board: board._id });
//     await board.deleteOne();

//     res.status(200).json({
//       success: true,
//       message: "Board and associated lists/cards deleted successfully",
//     });
//   } catch (error) {
//     res.status(500).json({ message: "Error deleting board", error });
//   }
// };
const deleteBoard = async (req, res) => {
  try {
    const board = await getOwnedBoards(req.user._id, req.params.id);

    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found or you do not have access",
      });
    }

    // 1. Find all lists belonging to this board
    const lists = await List.find({ board: board._id });

    // 2. Extract all list IDs into an array
    const listIds = lists.map((list) => list._id);

    // 3. Delete all cards belonging to these lists
    await Card.deleteMany({
      list: {
        $in: listIds,
      },
    });

    // 4. Delete all lists belonging to this board
    await List.deleteMany({ board: board._id });

    // 5. Delete the board
    await board.deleteOne();

    res.status(200).json({
      success: true,
      message: "Board and associated lists/cards deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting board:", error);

    res.status(500).json({
      message: "Error deleting board",
      error: error.message,
    });
  }
};


export { createBoard, getBoards, getBoard, updateBoard, deleteBoard };
