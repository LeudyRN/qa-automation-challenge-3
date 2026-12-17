import { expect } from '@playwright/test';
import { newBook } from '../support/books';
import { expectCreated } from '../support/contracts';
import { test } from '../support/library';

test('AddBook devuelve 200, el JSON esperado y el ID concatenado en menos de 500 ms', async ({ library }) => {
  const book = newBook('Cuaderno de botánica');
  await library.warmConnection();
  expectCreated(await library.add(book), book);
});

test('AddBook devuelve 500 y un cuerpo vacío si aisle contiene letras', async ({ library }) => {
  const book = { ...newBook('Guía de minerales'), aisle: 'abc' };
  const response = await library.add(book);
  expect(response.status).toBe(500);
  expect(response.body).toBe('');
});
