import mongoose, { Schema, Document } from "mongoose";

export interface IClick extends Document {
  linkId: mongoose.Types.ObjectId;
  clickedAt: Date;
  referrer: string | null;
  userAgent: string | null;
}

const ClickSchema = new Schema<IClick>({
  linkId: {
    type: Schema.Types.ObjectId,
    ref: "Link",
    required: true,
    index: true
  },
  clickedAt: {
    type: Date,
    default: Date.now
  },
  referrer: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  }
});

const Click = mongoose.model<IClick>("Click", ClickSchema);

export default Click;
