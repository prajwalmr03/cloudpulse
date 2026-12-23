import jwt from 'jsonwebtoken';

// Allows the request only if it carries a valid token
export const requireAuth = (req, res, next) => {
  const [type, token] = (req.headers.authorization ?? '').split(' ');

  try {
    if (type !== 'Bearer') throw new Error('Missing token');
    req.user = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Please log in' });
  }

  next();
};

// Allows the request only for the given role
export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({ message: 'You are not allowed to do this' });
  }
  next();
};