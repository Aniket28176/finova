
const express = require("express");
const router = express.Router();
const {register,login,logout,getCurrentUser,adminRegister} = require("../controller/authController");

router.post("/login", login);
router.post("/logout", logout);
router.get("/me", getCurrentUser);
router.post("/admin-register", adminRegister);

module.exports = router;
