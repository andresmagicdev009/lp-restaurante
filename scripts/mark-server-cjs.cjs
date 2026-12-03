// El package.json raiz declara "type": "module" (lo necesita Vite), pero el
// servidor compila a CommonJS. Este package.json local le dice a Node que
// trate los .js de dist-server como CommonJS.
const fs = require('fs');
const path = require('path');
fs.writeFileSync(path.join(__dirname, '..', 'dist-server', 'package.json'), '{ "type": "commonjs" }\n');
