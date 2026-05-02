'use strict';

const LEVEL_PRIORITY = { silent: 0, error: 1, warn: 2, info: 3, debug: 4 };

function resolveLogLevel() {
    if (process.env.LOG_LEVEL) {
        const level = process.env.LOG_LEVEL.toLowerCase();
        if (Object.prototype.hasOwnProperty.call(LEVEL_PRIORITY, level)) {
            return level;
        }
    }
    if (typeof process.env.JEST_WORKER_ID !== 'undefined') {
        return 'silent';
    }
    return 'info';
}

function shouldEmit(levelName) {
    return LEVEL_PRIORITY[levelName] <= LEVEL_PRIORITY[resolveLogLevel()];
}

function formatPrefix(component, bindings) {
    const parts = [`${component}`];
    if (bindings && typeof bindings === 'object') {
        for (const [key, value] of Object.entries(bindings)) {
            if (value !== undefined && value !== null) {
                parts.push(`${key}=${value}`);
            }
        }
    }
    return `[${parts.join(' ')}]`;
}

function writeLine(levelName, component, bindings, message) {
    if (!shouldEmit(levelName)) {
        return;
    }
    const ts = new Date().toISOString();
    const line = `${ts} ${levelName.toUpperCase()} ${formatPrefix(component, bindings)} ${message}`;
    if (levelName === 'error') {
        process.stderr.write(`${line}\n`);
    } else {
        process.stdout.write(`${line}\n`);
    }
}

/**
 * @param {string} component Logical subsystem (e.g. 'AppointmentService', 'http').
 * @param {Record<string, unknown>} [bindings] Shown after the component (e.g. requestId).
 */
function createLogger(component, bindings = {}) {
    return {
        child(extraBindings = {}) {
            return createLogger(component, { ...bindings, ...extraBindings });
        },
        debug(message) {
            writeLine('debug', component, bindings, String(message));
        },
        info(message) {
            writeLine('info', component, bindings, String(message));
        },
        warn(message) {
            writeLine('warn', component, bindings, String(message));
        },
        /**
         * @param {string | Error} first Message or Error
         * @param {string} [second] Message when first is an Error
         */
        error(first, second) {
            if (first instanceof Error) {
                const label = second != null ? String(second) : 'Error';
                writeLine('error', component, bindings, `${label}: ${first.message}`);
                if (shouldEmit('error')) {
                    process.stderr.write(`${first.stack}\n`);
                }
                return;
            }
            writeLine('error', component, bindings, String(first));
        },
    };
}

const { formatForLog } = require('./formatForLog');

module.exports = {
    createLogger,
    formatForLog,
};
