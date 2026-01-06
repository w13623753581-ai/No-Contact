const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const path = require('path');

const dev = false;
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, dir: path.join(__dirname, '..') });
const handle = app.getRequestHandler();

console.log('断联守护者 - NoContact Guardian');
console.log('===============================');
console.log(`启动中...`);
console.log(`请在浏览器访问: http://${hostname}:${port}`);

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error:', err);
      res.statusCode = 500;
      res.end('Internal Server Error');
    }
  })
    .once('error', (err) => {
      console.error('Server error:', err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`✓ 服务器运行在 http://${hostname}:${port}`);
      console.log(`  按 Ctrl+C 停止服务器`);
    });
});
