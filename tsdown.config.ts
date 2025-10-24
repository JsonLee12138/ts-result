import { defineConfig } from 'tsdown';

export default defineConfig([
  {
    outDir: 'dist',
    dts: {
      emitDtsOnly: true
    },
    clean: true
  },
  {
    format: 'esm',
    dts: false,
    clean: true,
    outputOptions: {
      file: './dist/es/index.mjs'
    }
  },
  {
    outDir: 'dist/cjs',
    format: 'cjs',
    dts: false,
    clean: true
  },
  {
    format: 'umd',
    entry: './src/umd.ts',
    outputOptions: {
      name: 'Result',
      file: './dist/umd/index.js'
    },
    clean: true
  },
  {
    format: 'iife',
    entry: './src/umd.ts',
    outputOptions: {
      file: './dist/iife/index.js'
    },
    clean: true
  }
])
