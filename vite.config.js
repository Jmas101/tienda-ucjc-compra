import { defineConfig } from 'vite';
import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
const version = `v${pkg.version}`;

export default defineConfig({
  build: {
    outDir: version,
    emptyOutDir: true,
    lib: {
      entry: 'src/main.js',
      formats: ['es'],
      fileName: () => 'remote.js',
    },
    rolldownOptions: {
      output: {
        codeSplitting: false,
      },
    },
  },
  plugins: [
    {
      name: 'copiar-demo-y-raiz',
      apply: 'build',
      closeBundle() {
        const demo = fs.readFileSync('demo/index.html', 'utf8');
        fs.writeFileSync(`${version}/index.html`, demo.replace('../src/main.js', './remote.js'));
        fs.writeFileSync(
          'index.html',
          `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=./${version}/"><title>Tienda UCJC · Compra C</title><a href="./${version}/">Ir a ${version}</a>\n`
        );
      },
    },
  ],
});
