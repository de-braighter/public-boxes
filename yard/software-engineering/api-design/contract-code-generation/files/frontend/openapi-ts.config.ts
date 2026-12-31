import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: '../api/openapi.yaml',
  output: 'src/app/contract',
  plugins: ['@hey-api/typescript', { name: 'zod', exportFromIndex: true }],
});
