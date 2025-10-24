# rusty-result-kit

[中文文档](./README.zh.md)

`rusty-result-kit` provides a lightweight `Result<T, E>` container for TypeScript projects so you can model fallible operations without throwing exceptions everywhere. It mirrors the ergonomics of Rust's `Result` while staying tiny and dependency-free.

## Features

- Type-safe success or failure container with a discriminated API (`ok` / `err`).
- Works for synchronous and asynchronous code via `from`, `fromAsync`, and `fromPromise` helpers.
- Fluent transformations (`map`, `mapErr`, `mapAsync`) and fallbacks (`unwrap`, `unwrapOr`, `expect`).
- Zero runtime dependencies and multiple distribution targets (ESM, CJS, UMD, IIFE) with bundled typings.

## Installation

Choose your favourite package manager:

```bash
pnpm add rusty-result-kit
# or
yarn add rusty-result-kit
# or
npm install rusty-result-kit
```

## Quick Start

Wrap potentially throwing code and make consumers handle failures explicitly:

```ts
import { Result } from 'rusty-result-kit';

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

## Handle Errors Explicitly

Convert async code into a `Result` and branch on success or failure without try/catch noise:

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

## Pattern Matching and Side Effects

Use the fluent helpers to keep control flow declarative:

```ts
const message = Result.from(() => maybeFailingSyncWork())
  .inspect((value) => console.log('success', value))
  .inspectErr((error) => console.warn('error', error))
  .match({
    ok: (value) => `Finished with ${value}`,
    err: (error) => `Could not finish: ${error.message}`,
  });
```

When you only need booleans, `isOkAnd` and `isErrAnd` narrow types for you:

```ts
const result = Result.from(() => findUser(id));

if (result.isOkAnd((user) => user.isActive)) {
  // `user` is inferred as active here
}
```

## API Overview

### Static helpers

| Helper | Description |
| --- | --- |
| `Result.ok(value)` | Wrap a successful value. |
| `Result.err(error)` | Wrap an error payload. |
| `Result.from(fn)` | Capture thrown errors from a synchronous function. |
| `Result.fromAsync(fn)` | Capture thrown errors or rejections from an async function. |
| `Result.fromPromise(promise)` | Convert an existing promise result into `Result`. |

### Instance helpers

| Helper | Description |
| --- | --- |
| `ok`, `error`, `value` | Accessors for the internal state. |
| `map`, `mapAsync` | Transform the success branch. |
| `mapErr` | Transform the error branch. |
| `unwrap`, `unwrapOr`, `expect` | Retrieve the value with configurable fallbacks. |
| `match` | Exhaustively branch on success or failure. |
| `inspect`, `inspectErr` | Run side effects without changing the result. |
| `isOkAnd`, `isErrAnd` | Predicates that also refine the carried types. |
| `[Symbol.iterator]` | Destructure into `[value, error]` when needed. |

## Typing Tips

The error type is generic, so you can model domain-specific failures:

```ts
type ParseError =
  | { kind: 'invalid-number'; input: string }
  | { kind: 'negative-number'; input: number };

function parsePositiveInt(input: string): Result<number, ParseError> {
  return Result.from(() => {
    const parsed = Number.parseInt(input, 10);
    if (Number.isNaN(parsed)) {
      throw { kind: 'invalid-number', input } satisfies ParseError;
    }
    if (parsed < 0) {
      throw { kind: 'negative-number', input: parsed } satisfies ParseError;
    }
    return parsed;
  });
}
```

TypeScript infers `Result<number, ParseError>` for every helper chained after `parsePositiveInt`, so you keep compile-time guarantees across the call site.

## Distribution Targets

The package exports multiple build artifacts so you can choose what works best for your tooling:

- ES modules at `rusty-result-kit` (default `import`).
- CommonJS at `rusty-result-kit` via `require`.
- Browser-ready UMD bundle at `rusty-result-kit/umd`.
- Minified IIFE bundle at `rusty-result-kit/iife` for quick `<script>` usage.
- Type definitions at `rusty-result-kit` or `rusty-result-kit/index.d.ts`.

Tree-shaking works out of the box because the implementation is small and side-effect free.
