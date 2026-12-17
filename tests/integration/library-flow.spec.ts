import { bookId, newBook } from '../support/books';
import { expectCreated, expectDeleted, expectFound, expectMissingOnGet } from '../support/contracts';
import { test } from '../support/library';

test('Crea, consulta, elimina y verifica la ausencia de dos libros', async ({ library }) => {
  const books = [newBook('Historias del litoral'), newBook('Guía de aves del Caribe')];
  await library.warmConnection();

  await test.step('Crear ambos libros', async () => {
    for (const book of books) {
      expectCreated(await library.add(book), book);
    }
  });

  await test.step('Consultar ambos libros por ID', async () => {
    for (const book of books) {
      expectFound(await library.get(bookId(book)), book);
    }
  });

  await test.step('Eliminar ambos libros', async () => {
    for (const book of books) {
      const id = bookId(book);
      expectDeleted(await library.remove(id), id);
    }
  });

  await test.step('Verificar que ambos IDs devuelven 404', async () => {
    for (const book of books) {
      expectMissingOnGet(await library.get(bookId(book)));
    }
  });
});
