export function isAuthenticated(req, res, next) {
  if (!req.session.user) {
    return res.status(401).send({ errorMessage: "Not logged in" });
  }
  next();
}

export function isAdmin(req, res, next) {
  if (req.session.user?.role !== "admin") {
    return res.status(403).send({ errorMessage: "Not admin" });
  }
  next();
}
