const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for an authenticated user.
 *
 * The token payload is consumed later by the authentication middleware as
 * `req.user`, so keep these field names synchronized with endpoint usage.
 *
 * @param {Object} user - Authenticated user data.
 * @param {Object} user.profileId - Profile associated with the user account.
 * @param {string} user.profileId._id - Profile identifier used by endpoints as `req.user.id`.
 * @param {string} user.profileId.userId - Domain user identifier used by endpoints as `req.user.userId`.
 * @param {string} user.role - User role included in the token payload.
 * @returns {string} Signed JSON Web Token.
 */
function generateJwt(user) {
    const payload = {
        id: user.profileId._id,
        userId: user.profileId.userId,
        role: user.role
    };

    return jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
}

module.exports = { generateJwt };
