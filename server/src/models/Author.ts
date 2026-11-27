import mongoose, { Schema, Document } from 'mongoose';

export interface IAuthor extends Document {
  firstName: string;
  lastName: string;
  bio: string;
  birthYear: number;
  books: mongoose.Types.ObjectId[];
  fullName: string;
}

const authorSchema = new Schema<IAuthor>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    bio: { type: String, default: 'Məlumat yoxdur.' },
    birthYear: { type: Number, required: true },
    books: [{ type: Schema.Types.ObjectId, ref: 'Book' }],
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

authorSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

export const Author = mongoose.model<IAuthor>('Author', authorSchema);