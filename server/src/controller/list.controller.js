import List from "../models/list.model.js";
import Card from "../models/card.model.js";
import { getOwnedBoards, getOwnedLists } from "../utils/checkOwner.js";

const createList = async (req, res) => {
  try {
    const { title } = req.body;
    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const board = await getOwnedBoards(req.user._id, req.params.boardId);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found or you do not have access",
      });
    }
    const lastList = await List.findOne({ board: board._id }).sort({
      position: -1,
    });
    const position = lastList ? lastList.position + 1000 : 1000;

    const list = await List.create({
      title,
      board: board._id,
      position: position || 1000,
    });

    res
      .status(201)
      .json({ success: true, message: "List created successfully", list });
  } catch (error) {
    res.status(500).json({ message: "Error creating list", error });
  }
};

const getLists = async (req, res) => {
  try {
    const board = await getOwnedBoards(req.user._id, req.params.boardId);
    if (!board) {
      return res.status(404).json({
        success: false,
        message: "Board not found or you do not have access",
      });
    }
    const lists = await List.find({ board: board._id })
      .sort({ position: 1 })
      // .skip(1)
      // .limit(2);
    res
      .status(200)
      .json({ success: true, message: "Lists fetched successfully", lists });
  } catch (error) {
    res.status(500).json({ message: "Error fetching lists", error });
  }
};

const updateList = async (req, res) => {
  try {
    const list = await getOwnedLists(req.user._id, req.params.id);
    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found or you do not have access",
      });
    }
    const { title, position } = req.body;
    const updateData = {};
    if (title && title.trim()) updateData.title = title.trim();
    if (typeof position === "number") updateData.position = position;
    const updatedList = await List.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true },
    );
    res
      .status(200)
      .json({ success: true, message: "List updated successfully", list: updatedList });
  } catch (error) {
    console.error("Error updating list:", error);
    res.status(500).json({ success: false, message: "Error updating list" });
  }
};

const deleteList = async (req, res) => {
  try {
    const list = await getOwnedLists(req.user._id, req.params.id);
    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found or you do not have access",
      });
    }
    await Card.deleteMany({ list: list._id });
    await list.deleteOne();
    res.status(200).json({ success: true, message: "List deleted successfully" });
  } catch (error) {
    console.error("Error deleting list:", error);
    res.status(500).json({ success: false, message: "Error deleting list" });
  }
};

export { createList, getLists, updateList, deleteList };
