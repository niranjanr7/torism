const app = require('./app');
const config = require('./config');

function start() {
  app.listen(config.port, () => {
    console.log(`Tourism API listening at http://localhost:${config.port}`);
  });
}

start();
