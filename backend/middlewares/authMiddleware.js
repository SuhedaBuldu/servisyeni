const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const error = new Error('Yetkilendirme tokeni gerekli');
    error.statusCode = 401;
    return next(error);
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch (error) {
    error.message = 'Gecersiz veya suresi dolmus token';
    error.statusCode = 401;
    return next(error);
  }
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const error = new Error('Bu islem icin yetkiniz yok');
      error.statusCode = 403;
      return next(error);
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles
};
