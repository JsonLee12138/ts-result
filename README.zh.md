# ts-result

`ts-result` 是一个轻量的 `Result<T, E>` 容器，帮助你在 TypeScript 项目里显式描述成功与失败的结果，而不用处处抛异常。

## 安装

任选常用的包管理器：

```bash
pnpm add ts-result
# 或者
yarn add ts-result
# 或者
npm install ts-result
```

## 快速上手

```ts
import { Result } from 'ts-result';

function parseCount(input: string): Result<number, Error> {
  return Result.from(() => {
    const value = Number.parseInt(input, 10);
    if (Number.isNaN(value)) {
      throw new Error('count 必须是数字');
    }
    return value;
  });
}

const count = parseCount('3')
  .map((value) => value * 2)
  .unwrapOr(0); // -> 6

const fallback = parseCount('oops').unwrapOr(0); // -> 0
```

## 显式处理错误

```ts
const result = await Result.fromAsync(async () => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('请求失败');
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

## API 速览

- `Result.ok(value)` / `Result.err(error)` 显式创建成功或失败的结果。
- `Result.from(fn)` 与 `Result.fromAsync(fn)` 会捕获函数抛出的错误并返回 `Result`。
- `map`、`mapErr` 与 `mapAsync` 在不改变另外一个分支的前提下转换成功值或错误。
- `unwrap`、`unwrapOr`、`expect` 提供不同的方式获取成功值。
- `match`、`inspect` 以及 `isOkAnd` 等谓词工具让分支逻辑与调试更加清晰。
