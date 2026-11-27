import mongoose from 'mongoose';
import { connectDB } from './db';
import { Author } from './models/Author';
import { Book } from './models/Book';
import { Review } from './models/Review';

const seedDatabase = async () => {
  await connectDB();

  await Review.deleteMany({});
  await Book.deleteMany({});
  await Author.deleteMany({});

  const author1 = await Author.create({
    firstName: 'Fyodor',
    lastName: 'Dostoyevsky',
    bio: 'Klassik rus ədəbiyyatının görkəmli nümayəndəsi.',
    birthYear: 1821,
  });

  const author2 = await Author.create({
    firstName: 'George',
    lastName: 'Orwell',
    bio: 'İngilis yazıçısı və publisisti.',
    birthYear: 1903,
  });

  const book1 = await Book.create({
    title: 'The Gambler',
    author: author1._id,
    isbn: '978-0140447927',
    publishedYear: 1867,
    description: 'Qumar asılılığı və insan psixologiyası haqqında roman. ala bunu helede oxumamisma evde toz alir gedib baslayacam birde',
    genres: ['Classic', 'Psychological Fiction'],
    rating: 4.7,
  });

  const book2 = await Book.create({
    title: '1984',
    author: author2._id,
    isbn: '978-0451524935',
    publishedYear: 1949,
    description: 'Totalitar rejim və nəzarət cəmiyyəti haqqında antiutopiya.',
    genres: ['Dystopian', 'Sci-Fi'],
    rating: 4.9,
  });

  author1.books.push(book1._id as mongoose.Types.ObjectId);
  await author1.save();

  author2.books.push(book2._id as mongoose.Types.ObjectId);
  await author2.save();

  await Review.create([
    {
      book: book1._id,
      reviewer: 'Ayxan',
      rating: 5,
      comment: 'Çox sürətli oxunur və atmosferi əladır.',
    },
    {
      book: book2._id,
      reviewer: 'Hüseyn',
      rating: 5,
      comment: 'salam men huseyn salam men bu kitabi xosdadim.',
    },
    {
      book: book2._id,
      reviewer: 'ADIL',
      rating: 5,
      comment: 'salam bunu cinden aldim daha ucuz oldu ozde daha yaxsi yazilib cin urekdi.',
    },
  ]);

  console.log('Baza test məlumatlari ilə dolduruldu! get sellen indi');
  process.exit(0);
};

seedDatabase();