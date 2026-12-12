const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT token for an authenticated user.
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET || 'swm_fallback_secret_key',
    { expiresIn: '7d' }
  );
};

module.exports = generateToken;
