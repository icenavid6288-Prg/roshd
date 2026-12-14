import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
    const isLaravel = mode === 'laravel';

    return {
        plugins: [
            ...(isLaravel
                ? [
                      laravel({
                          input: ['resources/css/app.css', 'resources/js/app.tsx'],
                          refresh: true,
                      }),
                  ]
                : []),
            tailwindcss(),
            react(),
        ],
        resolve: {
            dedupe: ['react', 'react-dom'],
            alias: {
                '@': path.resolve(__dirname, 'resources/js'),
                'ziggy-js': path.resolve(__dirname, 'resources/js/lib/route.ts'),
            },
        },
        optimizeDeps: {
            entries: [],
            include: [
                'react',
                'react-dom',
                'react-dom/client',
                'react/jsx-runtime',
                'react/jsx-dev-runtime',
                '@inertiajs/react',
                'axios',
                'lucide-react',
                'framer-motion',
            ],
        },
        build: {
            target: 'es2020',
            cssMinify: true,
            sourcemap: false,
            emptyOutDir: true,
        },
        server: {
            host: '0.0.0.0',
            port: 3000,
            hmr: false,
            watch: {
                ignored: [
                    '**/vendor/**',
                    '**/storage/**',
                    '**/desktop/**',
                    '**/mobile/**',
                    '**/dist/**',
                    '**/dist-update/**',
                    '**/.playwright-cli/**',
                    '**/public/**',
                    '**/app/**',
                    '**/database/**',
                    '**/config/**',
                    '**/routes/**',
                    '**/bootstrap/**',
                    '**/tests/**',
                ],
            },
        },
    };
});
