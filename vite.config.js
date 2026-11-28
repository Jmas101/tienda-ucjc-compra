import { defineConfig } from 'vite';
import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
const version = `v${pkg.version}`;

export default defineConfig(({ command }) => ({
  root: command === 'serve' ? 'demo' : '.',
  build: {
    outDir: version,
    emptyOutDir: true,
    lib: {
      entry: 'src/main.js',
      formats: ['es'],
      fileName: () => 'remote.js',
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  plugins: [
    {
      name: 'copiar-demo-y-raiz',
      closeBundle() {
        if (fs.existsSync('demo/index.html')) {
          fs.copyFileSync('demo/index.html', `${version}/index.html`);
        }
        fs.writeFileSync(
          'index.html',
          `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./${version}/"><title>Tienda UCJC · Compra C</title><a href="./${version}/">Ir a ${version}</a>\n`
        );
      },
    },
  ],
}));