
const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        required: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    type: {
        type: String,
        enum: ["DEPOSIT", "WITHDRAWAL", "TRANSFER_SENT", "TRANSFER_RECEIVED"],
        required: true
    },
    relatedAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Account",
        default: null
    },
    status: {
        type: String,
        enum: ["SUCCESS", "FAILED", "PENDING"],
        default: "SUCCESS"
    },
    description: {
        type: String,
        trim: true,
        default: ""
    },
    reference: {
        type: String,
        unique: true,
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Transaction", TransactionSchema);

