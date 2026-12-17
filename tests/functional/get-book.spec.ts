import { bookId, newBook } from '../support/books';
import { expectCreated, expectFound, expectMissingOnGet } from '../support/contracts';
import { test } from '../support/library';

test('GetBook devuelve 200 y el libro esperado en menos de 500 ms', async ({ library }) => {
  const book = newBook('Manual de astronomía');
  expectCreated(await library.add(book), book, false);
  expectFound(await library.get(bookId(book)), book);
});

test('GetBook devuelve 404 y el mensaje esperado para un ID inexistente', async ({ library }) => {
  const id = bookId(newBook('Libro sin registrar'));
  expectMissingOnGet(await library.get(id));
});
