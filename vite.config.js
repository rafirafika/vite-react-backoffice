import { defineConfig, loadEnv } from 'vite';
import istanbul from 'vite-plugin-istanbul';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return defineConfig({
    base: '/',
    preview: {
      open: true,
      host: true,
    },
    plugins: [
      react(),
      istanbul({
        include: 'src/*',
        extension: ['.js', '.jsx'],
        requireEnv: false,
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    server: {
      open: true,
      port: 81,
      host: true,
      proxy: {
        '/proxy-kif': {
          target: env.VITE_API_URL || 'http://localhost:8080',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/proxy-kif/, ''),
        },
      },
    },
    build: {
      chunkSizeWarningLimit: 1000,
      sourcemap: false,
      cssCodeSplit: true,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
      },
      rollupOptions: {
        output: {
          chunkFileNames: 'js/[name]-[hash].js',
          entryFileNames: 'js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const name = assetInfo.name || '';
            const ext = name.split('.').pop();
            if (/\.css$/.test(name)) return `css/[name]-[hash].${ext}`;
            if (/\.(png|jpe?g|gif|svg|webp|ico)$/.test(name)) return `images/[name]-[hash].${ext}`;
            if (/\.(woff2?|eot|ttf|otf)$/.test(name)) return `fonts/[name]-[hash].${ext}`;
            return `assets/[name]-[hash].${ext}`;
          },
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
      include: ['test/unit/**/*.{test,spec}.{js,jsx}'],
      exclude: ['node_modules', 'dist'],
      coverage: {
        reporter: ['text', 'lcov'],
        include: ['src/components/**/*.{js,jsx}'],
        reportsDirectory: './coverage/unit',
        reportOnFailure: true,
        exclude: [
          'test/**',
          'src/main.jsx',
          'src/setupTests.js',
          'src/locales/**',
          'src/assets/**',
          'src/routes/**',
          'src/service/**',
          'src/slices/**',
          'src/stores/**',
          'src/lib/**',
        ],
      },
    },
  });
};
