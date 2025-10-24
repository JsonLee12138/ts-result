interface ResultOptions<T, E = Error> {
  value: T | undefined;
  error: E | undefined;
}

/**
 * Discriminated container that encapsulates either a successful value (`ok`) or an error (`err`).
 *
 * The `Result` type is inspired by Rust's `Result` and helps express fallible operations without
 * relying on exceptions. Instances are created via static helpers such as {@link Result.ok},
 * {@link Result.err}, {@link Result.from}, or {@link Result.fromAsync}.
 *
 * @typeParam T - Type of the successful value.
 * @typeParam E - Type of the error value, defaults to `Error`.
 */
export class Result<T, E = Error> {
  #v: T | undefined;
  #e: E | undefined;
  private constructor(options: ResultOptions<T, E>) {
    this.#v = options.value;
    this.#e = options.error;
  }

  /** Indicates whether the result represents success. */
  get ok(): boolean {
    return this.#e === void 0;
  }

  /** Returns the error value when the result is an error, otherwise `undefined`. */
  get error(): E | undefined {
    return this.#e;
  }

  /** Returns the successful value when available, otherwise `undefined`. */
  get value(): T | undefined {
    return this.#v;
  }

  /**
   * Maps the successful value using the provided transformer while preserving the error branch.
   *
   * @typeParam U - Transformed success type.
   * @param fn - Function invoked when the result is successful. Any thrown error becomes the new error.
   * @returns A new {@link Result} with mapped value or propagated error.
   */
  map<U>(fn: (value: T) => U): Result<U, E> {
    if (this.ok) {
      try {
        const newValue = fn(this.#v!);
        return new Result<U, E>({ value: newValue, error: void 0 });
      } catch (error) {
        return new Result<U, E>({ value: void 0, error: error as E });
      }
    }
    return new Result<U, E>({ value: void 0, error: this.#e });
  }

  /**
   * Transforms the error payload while keeping the successful value intact.
   *
   * @typeParam F - Transformed error type.
   * @param fn - Handler executed when the result is an error.
   * @returns A new {@link Result} containing the mapped error or original value.
   */
  mapErr<F>(fn: (error: E | undefined) => F): Result<T, F> {
    if (this.ok) {
      return new Result<T, F>({ value: this.#v, error: void 0 });
    }
    return new Result<T, F>({ value: void 0, error: fn(this.#e) });
  }

  /**
   * Asynchronously maps the successful value using the provided promise-returning transformer.
   *
   * @typeParam U - Transformed success type.
   * @param fn - Async mapper executed only if the result is successful.
   * @returns A promise resolved with a new {@link Result} where the value is mapped or the error propagated.
   */
  async mapAsync<U>(fn: (value: T) => Promise<U>): Promise<Result<U, E>> {
    if (this.ok) {
      try {
        const newValue = await fn(this.#v!);
        return new Result<U, E>({ value: newValue, error: void 0 });
      } catch (error) {
        return new Result<U, E>({ value: void 0, error: error as E });
      }
    }
    return new Result<U, E>({ value: void 0, error: this.#e });
  }

  /**
   * Returns the successful value when present, otherwise returns the supplied default.
   *
   * @param defaultValue - Value returned when the result represents an error.
   */
  unwrapOr(defaultValue: T): T {
    if (this.ok) {
      return this.#v as T;
    }
    return defaultValue;
  }

  /** Returns the successful value when present, otherwise `undefined`. */
  unwrap(): T | undefined {
    return this.#v;
  }

  /**
   * Returns the successful value or throws if the result represents an error.
   *
   * @param message - Optional custom error message, factory, or error instance to throw when failing.
   * @throws The stored error, a new `Error`, or the provided custom error when the result is an error.
   */
  expect(message?: string | ((e: E) => Error) | Error): T {
    if (this.ok) {
      return this.#v as T;
    }
    if (!message) {
      throw this.#e as Error;
    }
    if (typeof message === 'string') {
      throw new Error(message);
    } else if (typeof message === 'function') {
      throw message(this.#e as E);
    } else {
      throw message;
    }
  }

  /**
   * Pattern matches the result, invoking the `ok` handler on success or `err` handler on failure.
   *
   * @typeParam U - Return type of both handlers.
   * @param patterns - Object containing the match handlers.
   */
  match<U>(patterns: {
    ok: (value: T) => U;
    err: (error: E) => U;
  }): U {
    if (this.ok) {
      return patterns.ok(this.#v as T);
    }
    return patterns.err(this.#e as E);
  }

  /** Invokes the callback with the successful value for side effects, returning the original result. */
  inspect(fn: (value: T) => void): Result<T, E> {
    if (this.ok) {
      fn(this.#v as T);
    }
    return this;
  }

  /** Invokes the callback with the error value for side effects, returning the original result. */
  inspectErr(fn: (error: E) => void): Result<T, E> {
    if (!this.ok) {
      fn(this.#e as E);
    }
    return this;
  }

  /** Returns `true` if the result is successful and the predicate returns true for the value. */
  isOkAnd(predicate: (value: T) => boolean): boolean {
    return this.ok && predicate(this.#v as T);
  }

  /** Returns `true` if the result is an error and the predicate returns true for the error. */
  isErrAnd(predicate: (error: E) => boolean): boolean {
    return !this.ok && predicate(this.#e!);
  }

  /**
   * Executes the provided function, capturing any thrown error into a {@link Result.err}.
   *
   * @typeParam T - Success value type.
   * @typeParam E - Error type captured from thrown errors.
   * @param fn - Function that may throw.
   */
  static from<T, E = Error>(fn: () => T): Result<T, E> {
    try {
      const value = fn();
      return new Result<T, E>({ value, error: void 0 });
    } catch (error) {
      return new Result<T, E>({
        value: void 0,
        error: error as E,
      });
    }
  }

  /**
   * Executes an async function, capturing any rejection into a {@link Result.err}.
   *
   * @typeParam T - Success value type.
   * @typeParam E - Error type captured from thrown errors or rejections.
   * @param fn - Async function that may throw or reject.
   */
  static async fromAsync<T, E = Error>(fn: () => Promise<T>): Promise<Result<T, E>> {
    try {
      const value = await fn();
      return new Result<T, E>({ value, error: void 0 });
    } catch (error) {
      return new Result<T, E>({ value: void 0, error: error as E });
    }
  }

  /** Wraps an existing promise, returning an {@link Result.ok} on resolve or {@link Result.err} on reject. */
  static async fromPromise<T, E = Error>(promise: Promise<T>): Promise<Result<T, E>> {
    try {
      const value = await promise;
      return new Result<T, E>({ value, error: void 0 });
    } catch (error) {
      return new Result<T, E>({ value: void 0, error: error as E });
    }
  }

  /** Creates a successful result from the provided value. */
  static ok<T, E = Error>(value: T): Result<T, E> {
    return new Result<T, E>({ value, error: void 0 });
  }

  /** Creates an erroneous result from the provided error payload. */
  static err<T, E = Error>(error: E): Result<T, E> {
    return new Result<T, E>({ value: void 0, error });
  }

  // TODO: 静态方法 - all
  // 利用 promise.all 来实现
  // 目前不做是因为需要考虑类型安全问题

  // TODO: 静态方法 - any
  // 利用 promise.any 来实现
  // 目前不做是因为需要考虑类型安全问题

  *[Symbol.iterator]() {
    yield this.#v as T;
    yield this.#e as E;
  }
}

export default Result;
