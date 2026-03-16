const { createServer } = require('http');
const next = require('next');

const isDev = process.env.NODE_ENV !== 'production';
const port = process.env.PORT || 3000;
const app = next({ dev: isDev, hostname: '0.0.0.0', port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    handle(req, res);
  }).listen(port, '0.0.0.0', (err) => {
    if (err) throw err;
    console.log(`> Server ready on http://0.0.0.0:${port}`);
    console.log(`> Mode: ${isDev ? 'development' : 'production'}`);
  });
});