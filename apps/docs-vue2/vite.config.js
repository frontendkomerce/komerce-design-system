import { defineConfig } from 'vite';
import vue2 from '@vitejs/plugin-vue2';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/vue2/',
  plugins: [vue2(), tailwindcss()],
});
