import React, { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  GET_BOOKS,
  SEARCH_BOOKS,
  BOOKS_BY_GENRE,
  GET_BOOK,
  GET_AUTHORS,
  CREATE_BOOK,
  UPDATE_BOOK,
  DELETE_BOOK,
  ADD_REVIEW,
} from './graphql';

interface Author {
  id: string;
  fullName: string;
  bio?: string;
  birthYear?: number;
}

interface Review {
  id: string;
  reviewer: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface Book {
  id: string;
  title: string;
  isbn: string;
  publishedYear: number;
  description: string;
  genres: string[];
  rating: number;
  author: Author;
  reviews?: Review[];
}

export default function App() {
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [title, setTitle] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publishedYear, setPublishedYear] = useState(2024);
  const [genresText, setGenresText] = useState('Classic');
  const [rating, setRating] = useState(4.5);
  const [description, setDescription] = useState('');

  const [reviewer, setReviewer] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [comment, setComment] = useState('');


  const activeQuery = searchTerm.trim()
    ? SEARCH_BOOKS
    : selectedGenre
    ? BOOKS_BY_GENRE
    : GET_BOOKS;

  const activeVariables = searchTerm.trim()
    ? { query: searchTerm }
    : selectedGenre
    ? { genre: selectedGenre }
    : undefined;

  const { data, loading, error } = useQuery(activeQuery, {
    variables: activeVariables,
  });

  const { data: authorsData } = useQuery(GET_AUTHORS);

  const { data: detailData, loading: detailLoading } = useQuery(GET_BOOK, {
    variables: { id: selectedBookId },
    skip: !selectedBookId,
  });

  // Mutation-lar
  const [createBook, { loading: creating }] = useMutation(CREATE_BOOK, {
    refetchQueries: [{ query: GET_BOOKS }],
  });

  const [updateBook, { loading: updating }] = useMutation(UPDATE_BOOK, {
    refetchQueries: [{ query: GET_BOOKS }],
  });

  const [deleteBook] = useMutation(DELETE_BOOK, {
    refetchQueries: [{ query: GET_BOOKS }],
  });

  const [addReview] = useMutation(ADD_REVIEW, {
    refetchQueries: selectedBookId
      ? [{ query: GET_BOOK, variables: { id: selectedBookId } }]
      : [],
  });

  const books: Book[] =
    data?.books || data?.searchBooks || data?.booksByGenre || [];

  const showMessage = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const resetForm = () => {
    setTitle('');
    setAuthorId('');
    setIsbn('');
    setPublishedYear(2024);
    setGenresText('Classic');
    setRating(4.5);
    setDescription('');
    setEditingBook(null);
    setShowCreateForm(false);
  };

  const handleOpenEdit = (book: Book) => {
    setEditingBook(book);
    setShowCreateForm(true);
    setSelectedBookId(null);
    setTitle(book.title);
    setAuthorId(book.author.id);
    setIsbn(book.isbn);
    setPublishedYear(book.publishedYear);
    setGenresText(book.genres.join(', '));
    setRating(book.rating);
    setDescription(book.description || '');
  };

  const handleSubmitBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || (!editingBook && (!authorId || !isbn.trim()))) {
      showMessage('error', 'Zəhmət olmasa bütün vacib sahələri doldurun.');
      return;
    }

    const genresArray = genresText
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);

    try {
      if (editingBook) {
        await updateBook({
          variables: {
            id: editingBook.id,
            input: {
              title,
              publishedYear: Number(publishedYear),
              description,
              genres: genresArray,
              rating: Number(rating),
            },
          },
        });
        showMessage('success', 'Kitab uğurla yeniləndi!');
      } else {
        await createBook({
          variables: {
            input: {
              title,
              authorId,
              isbn,
              publishedYear: Number(publishedYear),
              description,
              genres: genresArray,
              rating: Number(rating),
            },
          },
        });
        showMessage('success', 'Yeni kitab əlavə edildi!');
      }
      resetForm();
    } catch (err: any) {
      showMessage('error', err.message || 'Əməliyyat zamanı xəta baş verdi.');
    }
  };

  const handleDelete = async (id: string, bookTitle: string) => {
    if (!window.confirm(`"${bookTitle}" kitabını silmək istədiyinizə əminsiniz?`)) return;
    try {
      await deleteBook({ variables: { id } });
      if (selectedBookId === id) setSelectedBookId(null);
      showMessage('success', 'Kitab silindi.');
    } catch (err: any) {
      showMessage('error', err.message);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookId || !reviewer.trim() || !comment.trim()) return;
    try {
      await addReview({
        variables: {
          bookId: selectedBookId,
          input: {
            reviewer,
            rating: Number(reviewRating),
            comment,
          },
        },
      });
      setReviewer('');
      setReviewRating(5);
      setComment('');
      showMessage('success', 'Rəyiniz əlavə edildi!');
    } catch (err: any) {
      showMessage('error', err.message);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, borderBottom: '1px solid #ddd', paddingBottom: 16 }}>
        <h1
          style={{ margin: 0, cursor: 'pointer' }}
          onClick={() => {
            setSelectedBookId(null);
            resetForm();
          }}
        >
          📚 GraphQL Bookstore
        </h1>
        <button
          onClick={() => {
            if (showCreateForm) {
              resetForm();
            } else {
              setSelectedBookId(null);
              setShowCreateForm(true);
            }
          }}
          style={{ padding: '10px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
        >
          {showCreateForm ? 'Siyahıya Qayıt' : '+ Yeni Kitab'}
        </button>
      </header>

      {feedback && (
        <div
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            borderRadius: 6,
            background: feedback.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: feedback.type === 'success' ? '#166534' : '#991b1b',
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* CREATE / EDIT FORM */}
      {showCreateForm && (
        <form onSubmit={handleSubmitBook} style={{ display: 'grid', gap: 12, background: '#f8fafc', padding: 20, borderRadius: 8, marginBottom: 24 }}>
          <h2>{editingBook ? 'Kitabı Redaktə Et' : 'Yeni Kitab Əlavə Et'}</h2>

          <input
            type="text"
            placeholder="Kitabın adı *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{ padding: 8 }}
          />

          {!editingBook && (
            <>
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                required
                style={{ padding: 8 }}
              >
                <option value="">Müəllif seçin *</option>
                {authorsData?.authors?.map((a: Author) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="ISBN (məs: 978-0140449136) *"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                required
                style={{ padding: 8 }}
              />
            </>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <input
              type="number"
              placeholder="Nəşr ili"
              value={publishedYear}
              onChange={(e) => setPublishedYear(Number(e.target.value))}
              style={{ padding: 8, flex: 1 }}
            />
            <input
              type="number"
              step="0.1"
              min="0"
              max="5"
              placeholder="Reytinq (0-5)"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              style={{ padding: 8, flex: 1 }}
            />
          </div>

          <input
            type="text"
            placeholder="Janrlar (vergüllə ayırın: Classic, Sci-Fi)"
            value={genresText}
            onChange={(e) => setGenresText(e.target.value)}
            style={{ padding: 8 }}
          />

          <textarea
            placeholder="Kitab haqqında təsvir..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{ padding: 8 }}
          />

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="submit"
              disabled={creating || updating}
              style={{ padding: '10px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
            >
              {editingBook ? 'Yadda Saxla' : 'Yarat'}
            </button>
            <button type="button" onClick={resetForm} style={{ padding: '10px 16px' }}>
              Ləğv et
            </button>
          </div>
        </form>
      )}

      {selectedBookId && !showCreateForm && (
        <div>
          <button onClick={() => setSelectedBookId(null)} style={{ marginBottom: 16, padding: '6px 12px', cursor: 'pointer' }}>
            ← Bütün kitablara qayıt
          </button>

          {detailLoading ? (
            <p>Yüklənir...</p>
          ) : detailData?.book ? (
            <div style={{ border: '1px solid #ddd', padding: 20, borderRadius: 8 }}>
              <h2>{detailData.book.title} ({detailData.book.publishedYear})</h2>
              <p><strong>Müəllif:</strong> {detailData.book.author.fullName}</p>
              <p><strong>ISBN:</strong> {detailData.book.isbn} | <strong>Reytinq:</strong> ⭐ {detailData.book.rating}</p>
              <p><strong>Janrlar:</strong> {detailData.book.genres.join(', ')}</p>
              <p>{detailData.book.description}</p>

              <hr style={{ margin: '20px 0' }} />
              <h3>Rəylər ({detailData.book.reviews.length})</h3>
              {detailData.book.reviews.length === 0 ? (
                <p>Hələ rəy yazılmayıb.</p>
              ) : (
                <ul style={{ paddingLeft: 20 }}>
                  {detailData.book.reviews.map((r: Review) => (
                    <li key={r.id} style={{ marginBottom: 8 }}>
                      <strong>{r.reviewer}</strong> (⭐ {r.rating}/5): {r.comment}
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleAddReview} style={{ marginTop: 16, display: 'grid', gap: 8, maxWidth: 400 }}>
                <h4>Rəy Yaz</h4>
                <input
                  type="text"
                  placeholder="Adınız"
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  required
                  style={{ padding: 6 }}
                />
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  style={{ padding: 6 }}
                />
                <textarea
                  placeholder="Şərhiniz..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  style={{ padding: 6 }}
                />
                <button type="submit" style={{ padding: '8px 12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}>
                  Rəy Göndər
                </button>
              </form>
            </div>
          ) : (
            <p>Kitab tapılmadı.</p>
          )}
        </div>
      )}

      {/* LIST VIEW */}
      {!selectedBookId && !showCreateForm && (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <input
              type="text"
              placeholder="Kitab adına görə axtar..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSelectedGenre('');
              }}
              style={{ flex: 1, padding: 8 }}
            />
            <select
              value={selectedGenre}
              onChange={(e) => {
                setSelectedGenre(e.target.value);
                setSearchTerm('');
              }}
              style={{ padding: 8 }}
            >
              <option value="">Bütün janrlar</option>
              <option value="Classic">Classic</option>
              <option value="Dystopian">Dystopian</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Psychological Fiction">Psychological Fiction</option>
            </select>
          </div>

          {loading && <p>Kitablar yüklənir...</p>}
          {error && <p style={{ color: 'red' }}>Xəta baş verdi: {error.message}</p>}

          {!loading && !error && books.length === 0 && (
            <p>Heç bir kitab tapılmadı.</p>
          )}

          <div style={{ display: 'grid', gap: 16 }}>
            {books.map((book) => (
              <div
                key={book.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 8,
                  padding: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <h3 style={{ margin: '0 0 6px 0' }}>{book.title}</h3>
                  <p style={{ margin: '0 0 4px 0', color: '#475569' }}>
                    {book.author?.fullName} • {book.publishedYear} • ⭐ {book.rating}
                  </p>
                  <small style={{ color: '#64748b' }}>{book.genres.join(', ')}</small>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setSelectedBookId(book.id)}
                    style={{ padding: '6px 12px', cursor: 'pointer' }}
                  >
                    Bax
                  </button>
                  <button
                    onClick={() => handleOpenEdit(book)}
                    style={{ padding: '6px 12px', cursor: 'pointer' }}
                  >
                    Redaktə
                  </button>
                  <button
                    onClick={() => handleDelete(book.id, book.title)}
                    style={{ padding: '6px 12px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}