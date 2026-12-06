const jwt = require("jsonwebtoken");
const cfg = require("../config");
const { HttpError } = require("../util");

const ROLES = ["user", "admin", "lecturer"];
const cookieName = function (role) { return "mi_" + role; };   // satu cookie per peran: user & admin bisa login bersamaan

function issue(res, role, id) {
  const token = jwt.sign({ sub: id, role: role }, cfg.jwtSecret, { expiresIn: "7d" });
  res.cookie(cookieName(role), token, { httpOnly: true, sameSite: cfg.cookieSameSite, secure: cfg.cookieSecure, maxAge: 7 * 864e5, path: "/" });
}
function clear(res, role) {
  res.clearCookie(cookieName(role), { httpOnly: true, sameSite: cfg.cookieSameSite, secure: cfg.cookieSecure, path: "/" });
}
function read(req, role) {
  const t = req.cookies && req.cookies[cookieName(role)];
  if (!t) return null;
  try {
    const p = jwt.verify(t, cfg.jwtSecret);
    return p.role === role ? { id: p.sub, role: role } : null;
  } catch (e) { return null; }
}
/* Wajib login sebagai `role`; hasil di req.auth */
function need(role) {
  return function (req, res, next) {
    const a = read(req, role);
    if (!a) return next(new HttpError(401, "Silakan masuk terlebih dahulu"));
    req.auth = a; next();
  };
}
/* Pembela CSRF: permintaan yang mengubah data wajib membawa header kustom (memicu preflight CORS) */
function csrfGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].indexOf(req.method) >= 0) return next();
  if (req.get("X-Requested-With") !== "magangin") return next(new HttpError(403, "Permintaan ditolak"));
  next();
}

module.exports = { ROLES, issue, clear, read, need, csrfGuard };
