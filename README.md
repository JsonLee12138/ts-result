# ts-result

`ts-result` provides a lightweight `Result<T, E>` container for TypeScript projects so you can model fallible operations without throwing exceptions everywhere.

## Installation

Choose your favourite package manager:

```bash
pnpm add ts-result
# or
yarn add ts-result
# or
npm install ts-result
```

## Quick Start

```ts
import { Result } from 'ts-result';

function parseCount(input: string): Result<number, Error> {
  return Result.from(() => {
    const value = Number.parseInt(input, 10);
    if (Number.isNaN(value)) {
      throw new Error('count must be a number');
    }
    return value;
  });
}

const count = parseCount('3')
  .map((value) => value * 2)
  .unwrapOr(0); // -> 6

const fallback = parseCount('oops').unwrapOr(0); // -> 0
```

## Handling Errors Explicitly

```ts
const result = await Result.fromAsync(async () => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Request failed');
  }
  return response.json();
});

const data = result.match({
  ok: (value) => value,
  err: (error) => {
    console.error(error);
    return null;
  },
});
```

## API Highlights

- `Result.ok(value)` / `Result.err(error)` create explicit success or failure results.
- `Result.from(fn)` and `Result.fromAsync(fn)` capture thrown errors inside a result instead of throwing.
- `map`, `mapErr`, and `mapAsync` transform successful values or errors while leaving the other branch untouched.
- `unwrap`, `unwrapOr`, and `expect` retrieve the success value with different fallback strategies.
- `match`, `inspect`, and predicate helpers such as `isOkAnd` simplify ergonomic branching and side effects.
