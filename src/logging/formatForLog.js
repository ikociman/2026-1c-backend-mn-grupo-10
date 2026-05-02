'use strict';

const util = require('util');

/**
 * Turns any value into a readable string for log lines (handles cycles, depth, large arrays).
 */
function formatForLog(value) {
    if (value === undefined) {
        return '(undefined)';
    }
    if (value === null) {
        return '(null)';
    }
    return util.inspect(value, {
        depth: 4,
        maxArrayLength: 20,
        maxStringLength: 800,
        breakLength: 100,
        compact: false,
    });
}

module.exports = { formatForLog };
