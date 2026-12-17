# Automatización API · Desafío #3

Pruebas funcionales y de integración de [Library API](https://rahulshettyacademy.com/Library/) con Playwright y TypeScript. Las pruebas envían solicitudes HTTP directamente mediante [APIRequestContext](https://playwright.dev/docs/api-testing).

## Instalación y ejecución

La suite requiere Node.js 22 o superior, npm y acceso a Internet para consultar el servicio público. La API se usa sin credenciales y la suite se ejecuta sin instalar navegadores.

```sh
npm ci
npm run typecheck
npm test
```

```sh
npm run test:functional
npm run test:integration
npm test -- tests/functional/get-book.spec.ts
```

## Configuración

| Variable | Valor predeterminado | Uso |
| --- | --- | --- |
| `LIBRARY_BASE_URL` | `https://rahulshettyacademy.com/Library/` | URL base opcional para ejecutar el mismo contrato en otro entorno. |

En PowerShell, usa `$env:LIBRARY_BASE_URL = 'https://rahulshettyacademy.com/Library/'` antes de ejecutar los tests si necesitas establecerla. La latencia se mide desde el envío de la solicitud hasta la recepción del cuerpo. El límite de éxito es estrictamente inferior a 500 ms y se aplica a las operaciones exitosas bajo prueba. El límite de espera HTTP es de 8 segundos por solicitud para obtener diagnóstico incluso al superar los 500 ms.

## Cobertura

| Suite | Casos | Validaciones |
| --- | ---: | --- |
| `Addbook.php` | 2 | HTTP 200, JSON exacto con `Msg` e `ID` como cadenas, `ID = isbn + aisle`, latencia y HTTP 500 con cuerpo vacío cuando `aisle` es alfabético. |
| `GetBook.php` | 2 | HTTP 200, arreglo con el libro solicitado y las claves `book_name`, `isbn`, `aisle` y `author` como cadenas, latencia y HTTP 404 con el mensaje esperado. |
| `DeleteBook.php` | 2 | HTTP 200, objeto con `msg` como cadena, latencia y HTTP 404 con el mensaje esperado. |
| Integración | 1 | Crea dos libros, consulta ambos, elimina ambos y comprueba que las dos consultas posteriores devuelven HTTP 404 y el mensaje esperado. Reutiliza las validaciones de las operaciones exitosas. |

Las respuestas JSON se comprueban contra el contrato del servicio, incluidos `Content-Type: application/json`, claves, tipos y valores esperados. Las verificaciones de latencia registran cada fallo y permiten que el flujo de integración continúe hasta la verificación de ausencia. Las pruebas funcionales de consulta y eliminación crean su propio libro como precondición. Cuando el alta es la primera operación medida, una consulta previa de solo lectura prepara la conexión HTTP. El reporte incluye el código y la duración de esa consulta. El límite de 500 ms se aplica a las operaciones exitosas medidas después de establecer la conexión.

## Datos dinámicos y reportes

Cada libro recibe un ISBN generado con bytes aleatorios y un `aisle` numérico aleatorio de cinco dígitos, enviado como cadena según el contrato. Los casos de ID inexistente generan un identificador nuevo sin registrar el libro. La limpieza de la prueba intenta eliminar los libros temporales pendientes incluso si una validación falla.

Cada ejecución guarda un reporte HTML y `junit.xml` en una carpeta nueva dentro de `reports/`. La terminal muestra la ruta. El HTML incluye adjuntos de cada solicitud con los datos generados, el código, el cuerpo de respuesta y la duración en milisegundos. Para abrirlo, usa la ruta impresa en la terminal y añade `/html`.

```sh
npm run report -- reports/<carpeta-de-ejecucion>/html
```

GitHub Actions ejecuta el chequeo de tipos y la suite al hacer push o abrir un pull request. También admite ejecuciones manuales. Los reportes se guardan como artefacto durante 14 días, incluso si fallan los tests.

## Estructura

```text
tests/functional/     Un archivo de pruebas por endpoint
tests/integration/    Flujo de dos libros
tests/support/        Generador, cliente HTTP, limpieza y validaciones
playwright.config.ts  URL, tiempos de prueba y reportes
.github/workflows/    Ejecución y artefactos en GitHub Actions
```
