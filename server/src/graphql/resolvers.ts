import { GraphQLError } from 'graphql';
import { Author } from '../models/Author';
import { Book } from '../models/Book';
import { Review } from '../models/Review';

export const resolvers = {
  Query: {
    books: async () => {
      return await Book.find();
    },
    book: async (_: unknown, { id }: { id: string }) => {
      return await Book.findById(id);
    },
    booksByGenre: async (_: unknown, { genre }: { genre: string }) => {
      return await Book.find({ genres: { $regex: new RegExp(`^${genre}$`, 'i') } });
    },
    searchBooks: async (_: unknown, { query }: { query: string }) => {
      return await Book.find({
        title: { $regex: query, $options: 'i' },
      });
    },
    authors: async () => {
      return await Author.find();
    },
    author: async (_: unknown, { id }: { id: string }) => {
      return await Author.findById(id);
    },
  },

  Mutation: {
    createAuthor: async (_: unknown, { input }: { input: any }) => {
      try {
        return await Author.create(input);
      } catch (error: any) {
        throw new GraphQLError(`Müəllif yaradıla bilmədi: ${error.message}`);
      }
    },

    createBook: async (_: unknown, { input }: { input: any }) => {
      try {
        const authorExists = await Author.findById(input.authorId);
        if (!authorExists) {
          throw new GraphQLError('Göstərilən müəllif tapılmadı');
        }

        const newBook = await Book.create({
          title: input.title,
          author: input.authorId,
          isbn: input.isbn,
          publishedYear: input.publishedYear,
          description: input.description || '',
          genres: input.genres || ['General'],
          rating: input.rating ?? 0,
        });

        authorExists.books.push(newBook._id as any);
        await authorExists.save();

        return newBook;
      } catch (error: any) {
        throw new GraphQLError(`Kitab yaradıla bilmədi: ${error.message}`);
      }
    },

    updateBook: async (_: unknown, { id, input }: { id: string; input: any }) => {
      try {
        const updated = await Book.findByIdAndUpdate(id, input, {
          new: true,
          runValidators: true,
        });
        if (!updated) throw new GraphQLError('Kitab tapılmadı');
        return updated;
      } catch (error: any) {
        throw new GraphQLError(`Yeniləmə xətası: ${error.message}`);
      }
    },

    deleteBook: async (_: unknown, { id }: { id: string }) => {
      const deleted = await Book.findByIdAndDelete(id);
      if (!deleted) return false;

      await Review.deleteMany({ book: id });
      await Author.findByIdAndUpdate(deleted.author, { $pull: { books: id } });
      return true;
    },

    addReview: async (_: unknown, { bookId, input }: { bookId: string; input: any }) => {
      try {
        const bookExists = await Book.findById(bookId);
        if (!bookExists) throw new GraphQLError('Kitab tapılmadı');

        return await Review.create({
          book: bookId,
          ...input,
        });
      } catch (error: any) {
        throw new GraphQLError(`Rəy əlavə edilmədi: ${error.message}`);
      }
    },
  },


  Book: {
    author: async (parent: any) => {
      return await Author.findById(parent.author);
    },
    reviews: async (parent: any) => {
      return await Review.find({ book: parent._id }).sort({ createdAt: -1 });
    },
  },

  Author: {
    books: async (parent: any) => {
      return await Book.find({ author: parent._id });
    },
  },

  Review: {
    book: async (parent: any) => {
      return await Book.findById(parent.book);
    },
    createdAt: (parent: any) => {
      return parent.createdAt ? new Date(parent.createdAt).toISOString() : '';
    },
  },
};