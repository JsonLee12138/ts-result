import { describe, expect, test } from 'vitest';
import { Result } from '../src';

describe('Result', () => {
  test('from creates an ok result when the function succeeds', () => {
    const result = Result.from(() => 1);
    expect(result.ok).toBe(true);
    expect(result.value).toBe(1);
    expect(result.error).toBeUndefined();
  });

  test('iterator', () => {
    const result = Result.from(() => 1);
    const [value, error] = result;
    expect(value).toBe(1);
    expect(error).toBeUndefined();
  });

  test('iterator error', () => {
    const result = Result.err<number, string>('error');
    const [value, error] = result;
    expect(value).toBeUndefined();
    expect(error).toBe('error');
  });

  test('from captures thrown errors into an err result', () => {
    const failure = new Error('boom');
    const result = Result.from(() => {
      throw failure;
    });
    expect(result.ok).toBe(false);
    expect(result.value).toBeUndefined();
    expect(result.error).toBe(failure);
  });

  test('map transforms the ok value and keeps error otherwise', () => {
    const ok = Result.ok<number, Error>(2).map((value) => value * 2);
    const err = Result.err<number, Error>(new Error('fail')).map((value) => value * 2);

    expect(ok.ok).toBe(true);
    expect(ok.value).toBe(4);
    expect(err.ok).toBe(false);
    expect(err.error).toBeInstanceOf(Error);
    expect(err.error?.message).toBe('fail');
  });

  test('map captures thrown errors from the mapper', () => {
    const mapperError = new Error('mapper');
    const result = Result.ok<number, Error>(1).map(() => {
      throw mapperError;
    });

    expect(result.ok).toBe(false);
    expect(result.error).toBe(mapperError);
  });

  test('mapErr transforms the error branch', () => {
    const errResult = Result.err<number, string>('initial').mapErr((err) => `${err}-mapped`);
    const okResult = Result.ok<number, string>(5).mapErr((err) => `${err}-mapped`);

    expect(errResult.error).toBe('initial-mapped');
    expect(errResult.value).toBeUndefined();
    expect(okResult.ok).toBe(true);
    expect(okResult.value).toBe(5);
  });

  test('mapAsync resolves with transformed value and captures rejection', async () => {
    const ok = await Result.ok<number, Error>(3).mapAsync(async (value) => value + 1);
    const mapperError = new Error('async error');
    const err = await Result.ok<number, Error>(3).mapAsync(async () => {
      throw mapperError;
    });

    expect(ok.ok).toBe(true);
    expect(ok.value).toBe(4);
    expect(err.ok).toBe(false);
    expect(err.error).toBe(mapperError);
  });

  test('unwrapOr returns default when err', () => {
    const okValue = Result.ok(10).unwrapOr(0);
    const errValue = Result.err<number, Error>(new Error('oops')).unwrapOr(0);

    expect(okValue).toBe(10);
    expect(errValue).toBe(0);
  });

  test('expect throws when err and returns value when ok', () => {
    const okResult = Result.ok('value');
    const errResult = Result.err<string, Error>(new Error('boom'));

    expect(okResult.expect()).toBe('value');
    expect(() => errResult.expect('custom message')).toThrowError('custom message');
  });

  test('match selects the correct branch', () => {
    const okMatched = Result.ok('ok').match({
      ok: (value) => `value-${value}`,
      err: (error) => `error-${error}`,
    });
    const errMatched = Result.err<string, string>('bad').match({
      ok: (value) => `value-${value}`,
      err: (error) => `error-${error}`,
    });

    expect(okMatched).toBe('value-ok');
    expect(errMatched).toBe('error-bad');
  });

  test('inspect and inspectErr run only on their respective branches', () => {
    const observedValues: number[] = [];
    const observedErrors: string[] = [];

    Result.ok<number, string>(42)
      .inspect((value) => {
        observedValues.push(value);
      })
      .inspectErr((error) => {
        observedErrors.push(error);
      });

    Result.err<number, string>('err')
      .inspect((value) => {
        observedValues.push(value);
      })
      .inspectErr((error) => {
        observedErrors.push(error);
      });

    expect(observedValues).toEqual([42]);
    expect(observedErrors).toEqual(['err']);
  });

  test('isOkAnd and isErrAnd apply predicates conditionally', () => {
    const okResult = Result.ok(5);
    const errResult = Result.err<number, Error>(new Error('bad'));

    expect(okResult.isOkAnd((value) => value > 3)).toBe(true);
    expect(okResult.isOkAnd((value) => value > 10)).toBe(false);
    expect(errResult.isErrAnd((error) => error.message === 'bad')).toBe(true);
    expect(errResult.isErrAnd((error) => error.message === 'other')).toBe(false);
  });

  test('fromAsync wraps async functions', async () => {
    const ok = await Result.fromAsync(async () => 'ok');
    const failure = new Error('async fail');
    const err = await Result.fromAsync<string, Error>(async () => {
      throw failure;
    });

    expect(ok.ok).toBe(true);
    expect(ok.value).toBe('ok');
    expect(err.ok).toBe(false);
    expect(err.error).toBe(failure);
  });

  test('fromPromise resolves and rejects correctly', async () => {
    const okPromise = Result.fromPromise(Promise.resolve('ok'));
    const errPromise = Result.fromPromise<string, Error>(
      Promise.reject(new Error('reject')),
    );

    const okResult = await okPromise;
    const errResult = await errPromise;

    expect(okResult.ok).toBe(true);
    expect(okResult.value).toBe('ok');
    expect(errResult.ok).toBe(false);
    expect(errResult.error).toBeInstanceOf(Error);
    expect(errResult.error?.message).toBe('reject');
  });
});
