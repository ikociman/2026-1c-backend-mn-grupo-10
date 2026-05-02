'use strict';

const crypto = require('crypto');
const { createLogger } = require('./logger');

/**
 * Express middleware: assigns `req.log` and prints one plain-text line per request when the response is sent.
 */
function requestLogger(req, res, next) {
    const requestId = crypto.randomUUID();
    req.requestId = requestId;
    const startedAt = Date.now();
    const log = createLogger('http', { requestId });
    req.log = log;

    res.on('finish', () => {
        const ms = Date.now() - startedAt;
        const path = req.originalUrl || req.url || '';
        log.info(`Handled ${req.method} ${path} -> HTTP ${res.statusCode} in ${ms}ms`);
    });

    next();
}

module.exports = { requestLogger };
