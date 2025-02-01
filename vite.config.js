import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
// Get Tauri development host from environment
const host = process.env.TAURI_DEV_HOST;
// Define Vite configuration
export default defineConfig({
    plugins: [react()],
    // Aliases for cleaner imports
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        strictPort: true,
        host: host || false, // Use Tauri dev host if available
        port: 5173, // Default Vite port (can be changed)
    },
    clearScreen: false, // Prevent Tauri from hiding Rust errors
    envPrefix: ['VITE_', 'TAURI_ENV_*'], // Expose Vite and Tauri-specific env vars
    build: {
        // Target correct browsers (Chromium for Windows, WebKit for macOS/Linux)
        target: process.env.TAURI_ENV_PLATFORM == 'windows'
            ? 'chrome105'
            : 'safari13',
        // Skip minification for debug builds
        minify: !process.env.TAURI_ENV_DEBUG ? 'esbuild' : false,
        // Generate sourcemaps for easier debugging
        sourcemap: !!process.env.TAURI_ENV_DEBUG,
    },
});
