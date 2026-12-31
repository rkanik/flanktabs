import { defineConfig } from 'vite'
import { resolve } from 'path'
import react from '@vitejs/plugin-react'
import { build as esbuildBuild } from 'esbuild'

// Content script must be one classic script. Rollup would emit import chunks
// that a content script cannot load. Emit it as a bundle asset so watch
// rebuilds keep dist/themeColorBridge.js (closeBundle writes get wiped).
function emitThemeColorBridge()
{
  return {
    name: 'emit-theme-color-bridge',
    apply: 'build' as const,
    async generateBundle(this: { emitFile: (file: { type: 'asset'; fileName: string; source: string }) => void })
    {
      const result = await esbuildBuild({
        entryPoints: [resolve(__dirname, 'src/content/themeColorBridge.ts')],
        bundle: true,
        format: 'iife',
        write: false,
        target: 'es2020',
        legalComments: 'none',
      });
      const source = result.outputFiles[0]?.text ?? '';
      this.emitFile({
        type: 'asset',
        fileName: 'themeColorBridge.js',
        source,
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), emitThemeColorBridge()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        sidepanel: 'index.html',
        navigator: resolve(__dirname, 'navigator.html'),
        background: resolve(__dirname, 'src/background.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) =>
        {
          // Output background.js at root level for service worker
          if (chunkInfo.name === 'background')
          {
            return 'background.js';
          }
          return 'assets/[name]-[hash].js';
        },
      },
    },
  },
})
