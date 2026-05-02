const app = require('./app');
const { createLogger } = require('./logging/logger');
const { Events } = require('./logging/events');

const PORT = 3000;
const HOST = 'localhost';

const log = createLogger('Server');

app.listen(PORT, HOST, () => {
    log.info(`${Events.SERVER_LISTENING} at http://${HOST}:${PORT}`);
});
