import Card from "../models/card.model.js";
import { getOwnedLists, getOwnedCards } from "../utils/checkOwner.js";
const createCard = async (req, res) => {
  try {
    const { title, description, priority } = req.body;
    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    const list = await getOwnedLists(req.user._id, req.params.listId);
    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found or you do not have access",
      });
    }
    const lastCard = await Card.findOne({ list: list._id }).sort({ position: -1 });
    const position = lastCard ? lastCard.position + 1000 : 1000;
    const card = await Card.create({
      title,
      description,
      position,
      priority,
      list: list._id,
    });

    res
      .status(201)
      .json({ success: true, message: "Card created successfully", card });
  } catch (error) {
    console.error("Error creating card:", error);
    const status = error.name === "ValidationError" ? 400 : 500;
    res
      .status(status)
      .json({ success: false, message: status === 400 ? error.message : "Error creating card" });
  }
};

const getCards = async (req, res) => {
  try {
    const list = await getOwnedLists(req.user._id, req.params.listId);
    if (!list) {
      return res.status(404).json({
        success: false,
        message: "List not found or you do not have access",
      });
    }
    const cards = await Card.find({ list: list._id }).sort({ position: 1 });

    res
      .status(200)
      .json({ success: true, message: "Cards fetched successfully", cards });
  } catch (error) {
    console.error("Error fetching cards:", error);
    res
      .status(500)
      .json({ success: false, message: "Error fetching cards" });
  }
};

const updateCard = async (req, res) => {
  try {
    const card = await getOwnedCards(req.user._id, req.params.id);
    if (!card) {
      return res.status(404).json({
        success: false,
        message: "Card not found or you do not have access",
      });
    }
    const { title, description, priority } = req.body;
    const updateData = {};
    if (title && title.trim()) updateData.title = title.trim();
    if (description && description.trim()) updateData.description = description.trim();
    if (priority) updateData.priority = priority;
    const updatedCard = await Card.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true },
    );
    res.status(200).json({
      success: true,
      message: "Card updated successfully",
      card: updatedCard,
    });
  } catch (error) {
    console.error("Error updating card:", error);
    const status = error.name === "ValidationError" ? 400 : 500;
    res
      .status(status)
      .json({ success: false, message: status === 400 ? error.message : "Error updating card" });
  }
};

const deleteCard = async (req, res) => {
  try {
    const card = await getOwnedCards(req.user._id, req.params.id);
    if (!card) {
      return res.status(404).json({
        success: false,
        message: "Card not found or you do not have access",
      });
    }
    await card.deleteOne();
    res
      .status(200)
      .json({ success: true, message: "Card deleted successfully" });
  } catch (error) {
    console.error("Error deleting card:", error);
    res
      .status(500)
      .json({ success: false, message: "Error deleting card" });
  }
};

const moveCard = async (req, res) => {
  try {
    const card = await getOwnedCards(req.user._id, req.params.id);
    if (!card) {
      return res.status(404).json({
        success: false,
        message: "Card not found or you do not have access",
      });
    }
    const { listId, position } = req.body;
    if (!listId) {
      return res.status(400).json({
        success: false,
        message: "listId is required",
      });
    }
    const targetList = await getOwnedLists(req.user._id, listId);

    if (!targetList) {
      return res.status(404).json({
        success: false,
        message: "targetlist not found or you do not have access",
      });
    }
    const currentList = await getOwnedLists(req.user._id, card.list);
    if (currentList.board.toString() !== targetList.board.toString()) {
      return res.status(400).json({
        success: false,
        message: "Both must be on the same board",
      });
    }
    let newposition = position;
    if (typeof newposition != "number") {
      const lastCard = await Card.findOne({ list: targetList._id }).sort({
        position: -1,
      });
      newposition = lastCard ? lastCard.position + 1000 : 1000;
    }
    card.list = targetList._id;
    card.position = newposition;
    await card.save();
    return res.status(200).json({
      success: true,
      message: "Card moved successfully",
      card,
    });
  } catch (error) {
    console.error("Error moving card:", error);
    res
      .status(500)
      .json({ success: false, message: "Error moving card" });
  }
};

export { createCard, getCards, updateCard, deleteCard, moveCard };
