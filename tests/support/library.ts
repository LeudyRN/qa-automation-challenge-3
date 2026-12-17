import { test as base, type APIResponse } from '@playwright/test';
import { performance } from 'node:perf_hooks';
import { bookId, newBook, type Book } from './books';

export interface LibraryResponse {
  status: number;
  contentType: string | undefined;
  body: string;
  durationMs: number;
}

interface Library {
  warmConnection(): Promise<void>;
  add(book: Book): Promise<LibraryResponse>;
  get(id: string): Promise<LibraryResponse>;
  remove(id: string): Promise<LibraryResponse>;
}

export const test = base.extend<{ library: Library }>({
  library: [async ({ request }, use, testInfo) => {
    const pending = new Set<string>();
    const options = { timeout: 8_000, maxRedirects: 0 };

    async function record(
      operation: string,
      input: Book | { ID: string },
      send: () => Promise<APIResponse>,
    ): Promise<LibraryResponse> {
      return base.step(operation, async () => {
        const start = performance.now();
        const response = await send();
        const result = {
          status: response.status(),
          contentType: response.headers()['content-type'],
          body: await response.text(),
          durationMs: performance.now() - start,
        };
        await testInfo.attach(operation, {
          body: JSON.stringify({ request: input, response: result }, null, 2),
          contentType: 'application/json',
        });
        return result;
      });
    }

    function remove(id: string, label = 'POST DeleteBook.php'): Promise<LibraryResponse> {
      const data = { ID: id };
      return record(`${label} · ${id}`, data, () => request.post('DeleteBook.php', { ...options, data }));
    }

    try {
      await use({
        async warmConnection() {
          const params = { ID: bookId(newBook('Preparación de conexión')) };
          await record('Preparar conexión con GET GetBook.php', params,
            () => request.get('GetBook.php', { ...options, params }));
        },
        add(book) {
          const id = bookId(book);
          pending.add(id);
          return record(`POST Addbook.php · ${id}`, book, () => request.post('Addbook.php', { ...options, data: book }));
        },
        get(id) {
          const params = { ID: id };
          return record(`GET GetBook.php · ${id}`, params, () => request.get('GetBook.php', { ...options, params }));
        },
        async remove(id) {
          const response = await remove(id);
          if (response.status === 200) {
            pending.delete(id);
          }
          return response;
        },
      });
    } finally {
      const errors: unknown[] = [];
      for (const id of pending) {
        try {
          const response = await remove(id, 'Limpieza con POST DeleteBook.php');
          if (response.status !== 200 && response.status !== 404) {
            throw new Error(`La limpieza de ${id} devolvió HTTP ${response.status}`);
          }
        } catch (error) {
          errors.push(error);
        }
      }
      if (errors.length) {
        throw new AggregateError(errors, 'Falló la limpieza de los libros de prueba');
      }
    }
  }, { timeout: 30_000 }],
});
