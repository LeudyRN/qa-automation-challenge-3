import { bookId, newBook } from '../support/books';
import { expectCreated, expectDeleted, expectMissingOnDelete } from '../support/contracts';
import { test } from '../support/library';

test('DeleteBook devuelve 200 y el mensaje esperado en menos de 500 ms', async ({ library }) => {
  const book = newBook('Atlas de senderos');
  const id = bookId(book);
  expectCreated(await library.add(book), book, false);
  expectDeleted(await library.remove(id), id);
});

test('DeleteBook devuelve 404 y el mensaje esperado para un ID inexistente', async ({ library }) => {
  const id = bookId(newBook('Libro sin registrar'));
  expectMissingOnDelete(await library.remove(id));
});
