import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Website chạy ở gốc tên miền (Vercel/custom domain) và dùng BrowserRouter.
  // base phải là '/' để asset không bị resolve sai ở deep link /ky-uc/:id.
  base: '/',
});
