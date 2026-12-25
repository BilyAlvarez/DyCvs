const app = require('./app');
const { closeBrowser } = require('../services/browser');

const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, () => {
  console.log(`DyCvs backend en http://localhost:${port}`);
});

const shutdown = () => {
  server.close(async () => {
    await closeBrowser();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
