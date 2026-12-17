import { expect } from '@playwright/test';
import { bookId, type Book } from './books';
import type { LibraryResponse } from './library';

const maxDurationMs = 500;

function expectFast(response: LibraryResponse, operation: string): void {
  expect.soft(response.durationMs, `${operation} debe tardar menos de ${maxDurationMs} ms`).toBeLessThan(maxDurationMs);
}

export function expectCreated(response: LibraryResponse, book: Book, measureLatency = true): void {
  expect(response.status, 'Código HTTP de alta').toBe(200);
  expect(JSON.parse(response.body)).toStrictEqual({ Msg: 'successfully added', ID: bookId(book) });
  if (measureLatency) {
    expectFast(response, `Alta de ${bookId(book)}`);
  }
}

export function expectFound(response: LibraryResponse, book: Book): void {
  expect(response.status, 'Código HTTP de consulta').toBe(200);
  expect(JSON.parse(response.body)).toStrictEqual([
    { book_name: book.name, isbn: book.isbn, aisle: book.aisle, author: book.author },
  ]);
  expectFast(response, `Consulta de ${bookId(book)}`);
}

export function expectDeleted(response: LibraryResponse, id: string): void {
  expect(response.status, 'Código HTTP de eliminación').toBe(200);
  expect(JSON.parse(response.body)).toStrictEqual({ msg: 'book is successfully deleted' });
  expectFast(response, `Eliminación de ${id}`);
}

export function expectMissingOnGet(response: LibraryResponse): void {
  expect(response.status, 'Código HTTP de consulta de un ID inexistente').toBe(404);
  expect(JSON.parse(response.body)).toStrictEqual({
    msg: 'The book by requested bookid / author name does not exists!',
  });
}

export function expectMissingOnDelete(response: LibraryResponse): void {
  expect(response.status, 'Código HTTP de eliminación de un ID inexistente').toBe(404);
  expect(JSON.parse(response.body)).toStrictEqual({
    msg: 'Delete Book operation failed, looks like the book doesnt exists',
  });
}
