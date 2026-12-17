import { randomBytes, randomInt } from 'node:crypto';

export interface Book {
  name: string;
  isbn: string;
  aisle: string;
  author: string;
}

export function newBook(title: string): Book {
  const suffix = randomBytes(8).toString('hex');
  return {
    name: `${title} ${suffix}`,
    isbn: `qa${suffix}`,
    aisle: String(randomInt(10_000, 100_000)),
    author: 'Equipo QA',
  };
}

export function bookId(book: Book): string {
  return book.isbn + book.aisle;
}
