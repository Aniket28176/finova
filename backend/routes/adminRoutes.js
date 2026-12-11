
const express = require("express");
const router = express.Router();
const { getAllUsers,getAllAccounts,getAllTransactions,deleteUser,deposit,withdraw,toggleAccountStatus,accessAccount } = require("../controller/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/users", getAllUsers);
router.get("/accounts", getAllAccounts);
router.get("/transactions", getAllTransactions);
router.post("/accounts/access", accessAccount);
router.delete("/users/:id", deleteUser);
router.post("/accounts/deposit", deposit);
router.post("/accounts/withdraw", withdraw);
router.patch("/accounts/:id/status", toggleAccountStatus);

module.exports = router;
