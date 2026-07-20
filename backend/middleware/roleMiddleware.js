const restrictTo = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error('Not authenticated'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403);
      return next(new Error('Forbidden: You do not have permission to access this resource'));
    }

    next();
  };
};

module.exports = { restrictTo };
