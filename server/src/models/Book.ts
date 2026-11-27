import mongoose, { Schema, Document } from 'mongoose';

export interface IBook extends Document {
  title: string;
  author: mongoose.Types.ObjectId;
  isbn: string;
  publishedYear: number;
  description: string;
  genres: string[];
  rating: number;
}

const bookSchema = new Schema<IBook>({
  title: { type: String, required: true, trim: true },
  author: { type: Schema.Types.ObjectId, ref: 'Author', required: true },
  isbn: { type: String, required: true, unique: true },
  publishedYear: { type: Number, required: true },
  description: { type: String, default: '' },
  genres: { type: [String], default: ['General'] },
  rating: { type: Number, default: 0, min: 0, max: 5 },
});

export const Book = mongoose.model<IBook>('Book', bookSchema);