export const typeDefs = `#graphql
  type Author {
    id: ID!
    firstName: String!
    lastName: String!
    fullName: String!
    bio: String
    birthYear: Int!
    books: [Book!]!
  }

  type Book {
    id: ID!
    title: String!
    author: Author!
    isbn: String!
    publishedYear: Int!
    description: String
    genres: [String!]!
    rating: Float!
    reviews: [Review!]!
  }

  type Review {
    id: ID!
    book: Book!
    reviewer: String!
    rating: Int!
    comment: String!
    createdAt: String!
  }


  input AuthorInput {
    firstName: String!
    lastName: String!
    bio: String
    birthYear: Int!
  }

  input BookInput {
    title: String!
    authorId: ID!
    isbn: String!
    publishedYear: Int!
    description: String
    genres: [String!]
    rating: Float
  }

  input UpdateBookInput {
    title: String
    publishedYear: Int
    description: String
    genres: [String!]
    rating: Float
  }

  input ReviewInput {
    reviewer: String!
    rating: Int!
    comment: String!
  }

  type Query {
    books: [Book!]!
    book(id: ID!): Book
    booksByGenre(genre: String!): [Book!]!
    searchBooks(query: String!): [Book!]!
    authors: [Author!]!
    author(id: ID!): Author
  }

  type Mutation {
    createAuthor(input: AuthorInput!): Author!
    createBook(input: BookInput!): Book!
    updateBook(id: ID!, input: UpdateBookInput!): Book
    deleteBook(id: ID!): Boolean!
    addReview(bookId: ID!, input: ReviewInput!): Review!
  }
`;