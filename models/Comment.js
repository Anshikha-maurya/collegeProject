import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

commentSchema.index({ property: 1, user: 1 });

const Comment = mongoose.model("Comment", commentSchema);
export default Comment;
