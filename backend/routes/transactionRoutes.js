const express = require("express");
const router = express.Router();
const {transfer,getTransaction } = require("../controller/transactionController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/transfer", authMiddleware, transfer);
router.get("/:accountNumber", authMiddleware, getTransaction);

module.exports = router;