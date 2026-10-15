import path from 'node:path';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { ViteMinifyPlugin } from 'vite-plugin-minify';
import ReactivityTransform from '@vue-macros/reactivity-transform/vite';

export default defineConfig(({ mode, command }) => {
  const isProd = process.env.NODE_ENV === 'production' && mode !== 'devprod';
  let apiUrl = 'http://localhost:8080/api';

  if (mode === 'staging' || mode === 'devstaging') {
    apiUrl = 'https://ariadne-portal-staging.d4science.org/api';
  } else if (mode === 'production' || mode === 'devprod') {
    apiUrl = 'https://portal.ariadne-infrastructure.eu/api';
  } else if (mode === 'dev') {
    apiUrl = 'https://ariadne-portal-dev.d4science.org/api';
  }

  const analyticsPlugin = () => ({
    name: 'html-transform',
    transformIndexHtml (html: string) {
      return html.replace('__APP_ENV__', isProd && mode === 'production' ? 'true' : 'false');
    },
  });

  return {
    base: '/',
    publicDir: 'static',

    plugins: [
      vue(),
      analyticsPlugin(),
      ReactivityTransform(),
      isProd && ViteMinifyPlugin(),
    ].filter(p => p),

    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
      extensions: ['.ts', '.js', '.vue', '.json'],
    },

    server: {
      host: 'localhost',
      port: 8081,
      strictPort: true,
      historyApiFallback: true,
    },

    build: {
      outDir: 'dist',
      emptyOutDir: true,
      sourcemap: !isProd,
      minify: isProd ? 'terser' : false,
      assetsDir: 'assets',
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          entryFileNames: 'assets/[name].[hash].js',
          chunkFileNames: 'assets/[name].[hash].js',
          assetFileNames: 'assets/[name].[hash][extname]',
          format: 'iife',
        },
        manualChunks: undefined,
      },
    },

    define: {
      __VUE_PROD_DEVTOOLS__: false,
      __APP_ENV__: JSON.stringify({
        assetPath: '/assets',
        apiUrl,
      }),
    },
  }
});
