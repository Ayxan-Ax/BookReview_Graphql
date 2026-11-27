import { gql } from '@apollo/client';

export const GET_BOOKS = gql`
  query GetBooks {
    books {
      id
      title
      isbn
      publishedYear
      description
      genres
      rating
      author {
        id
        fullName
      }
    }
  }
`;

export const SEARCH_BOOKS = gql`
  query SearchBooks($query: String!) {
    searchBooks(query: $query) {
      id
      title
      isbn
      publishedYear
      description
      genres
      rating
      author {
        id
        fullName
      }
    }
  }
`;

export const BOOKS_BY_GENRE = gql`
  query BooksByGenre($genre: String!) {
    booksByGenre(genre: $genre) {
      id
      title
      isbn
      publishedYear
      description
      genres
      rating
      author {
        id
        fullName
      }
    }
  }
`;

export const GET_BOOK = gql`
  query GetBook($id: ID!) {
    book(id: $id) {
      id
      title
      isbn
      publishedYear
      description
      genres
      rating
      author {
        id
        fullName
        bio
        birthYear
      }
      reviews {
        id
        reviewer
        rating
        comment
        createdAt
      }
    }
  }
`;

export const GET_AUTHORS = gql`
  query GetAuthors {
    authors {
      id
      fullName
    }
  }
`;

export const CREATE_BOOK = gql`
  mutation CreateBook($input: BookInput!) {
    createBook(input: $input) {
      id
      title
    }
  }
`;

export const UPDATE_BOOK = gql`
  mutation UpdateBook($id: ID!, $input: UpdateBookInput!) {
    updateBook(id: $id, input: $input) {
      id
      title
      publishedYear
      description
      genres
      rating
    }
  }
`;

export const DELETE_BOOK = gql`
  mutation DeleteBook($id: ID!) {
    deleteBook(id: $id)
  }
`;

export const ADD_REVIEW = gql`
  mutation AddReview($bookId: ID!, $input: ReviewInput!) {
    addReview(bookId: $bookId, input: $input) {
      id
      reviewer
      rating
      comment
      createdAt
    }
  }
`;
