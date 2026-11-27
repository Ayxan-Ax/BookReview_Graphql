import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  book: mongoose.Types.ObjectId;
  reviewer: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

const reviewSchema = new Schema<IReview>({
  book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
  reviewer: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export const Review = mongoose.model<IReview>('Review', reviewSchema);