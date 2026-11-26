import mongoose from "mongoose";
const listSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    board: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Board",
      required: true,
    },
    position: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);
listSchema.index({ board: 1, position: 1 });
const List = mongoose.model("List", listSchema);
export default List;
