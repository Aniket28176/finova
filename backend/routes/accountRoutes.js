
const express = require("express");
const router = express.Router();
const {createAccount,createCustomerAccount,getMyAccounts,getAccountDetails} = require("../controller/accountController");
const adminMiddleware = require("../middleware/adminMiddleware");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/create", authMiddleware, adminMiddleware, createAccount);
router.post("/create-customer", authMiddleware, adminMiddleware, createCustomerAccount);
router.get("/my-accounts", authMiddleware, getMyAccounts);
router.get("/details/:id", authMiddleware, getAccountDetails);

module.exports = router;
