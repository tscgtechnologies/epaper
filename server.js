const path = require('path');
const fs = require('fs');

// Ensure NODE_ENV is production
process.env.NODE_ENV = process.env.NODE_ENV || 'production';
const PORT = process.env.PORT || 3000;

// Path to Next.js standalone server output
const standaloneServerPath = path.join(__dirname, '.next', 'standalone', 'server.js');

if (fs.existsSync(standaloneServerPath)) {
  console.log(`> Launching Next.js standalone server from ${standaloneServerPath}`);
  require(standaloneServerPath);
} else {
  console.log('> Standalone build not found, starting Next.js custom HTTP server...');
  const next = require('next');
  const http = require('http');

  const app = next({ dev: false, dir: __dirname });
  const handle = app.getRequestHandler();

  app.prepare().then(() => {
    http.createServer((req, res) => {
      handle(req, res);
    }).listen(PORT, (err) => {
      if (err) throw err;
      console.log(`> NewsPaper ePaper running on http://localhost:${PORT}`);
    });
  }).catch((err) => {
    console.error('Error starting Next.js server:', err);
    process.exit(1);
  });
}
