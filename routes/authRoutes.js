const router = require("express").Router();
const auth = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");

router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/forgot-password", auth.forgotPassword);
router.post("/reset-password", auth.resetPassword);
router.post("/logout", auth.logout);

router.get("/profile", protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;
