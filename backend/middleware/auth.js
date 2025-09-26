const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  // Prefer Authorization header, fall back to cookie
  const authHeader = req.headers['authorization'];
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : req.cookies?.token;
  if (!token) return res.status(401).json({ message: 'Unauthorized: token missing' });

  jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
    if (err) return res.status(401).json({ message: 'Unauthorized: invalid token' });
    req.user = payload; // payload should include userId and role
    next();
  });
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!allowedRoles.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

module.exports = { authenticateToken, authorizeRoles };
