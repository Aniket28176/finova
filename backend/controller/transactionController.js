
const Account = require("../models/Accounts");
const Transaction = require("../models/Transaction");
const mongoose = require("mongoose");
const crypto = require("crypto");

const transfer = async (req, res) => {
    const { senderAccountNumber, receiverAccountNumber, amount } = req.body;
    let session;

    try {
        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ message: "Invalid amount" });
        }

        session = await mongoose.startSession();
        session.startTransaction();

        const senderAccount = await Account.findOne({
            accountNumber: senderAccountNumber,
            user: req.user.id
        }).session(session);

        if (!senderAccount) {
            await session.abortTransaction();
            return res.status(404).json({ message: "Sender account not found" });
        }

        if (senderAccount.status !== "active") {
            await session.abortTransaction();
            return res.status(400).json({ message: "Sender account is inactive" });
        }

        if (senderAccount.balance < numericAmount) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Insufficient funds" });
        }

        const receiverAccount = await Account.findOne({
            accountNumber: receiverAccountNumber
        }).populate("user").session(session);

        if (!receiverAccount) {
            await session.abortTransaction();
            return res.status(404).json({ message: "Receiver account not found" });
        }

        if (receiverAccount.status !== "active" || !receiverAccount.user || receiverAccount.user.role !== "customer" || !receiverAccount.user.isActive) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Receiver account is inactive" });
        }

        if (senderAccount._id.equals(receiverAccount._id)) {
            await session.abortTransaction();
            return res.status(400).json({
                message: "Cannot transfer to the same account"
            });
        }

        senderAccount.balance -= numericAmount;
        receiverAccount.balance += numericAmount;

        await senderAccount.save({ session });
        await receiverAccount.save({ session });

        await Transaction.create([
            {
                account: senderAccount._id,
                amount: numericAmount,
                type: "TRANSFER_SENT",
                relatedAccount: receiverAccount._id,
                reference: crypto.randomUUID(),
                description: `Transfer to account ${receiverAccount.accountNumber}`
            },
            {
                account: receiverAccount._id,
                amount: numericAmount,
                type: "TRANSFER_RECEIVED",
                relatedAccount: senderAccount._id,
                reference: crypto.randomUUID(),
                description: `Transfer from account ${senderAccount.accountNumber}`
            }
        ], { session, ordered: true });

        await session.commitTransaction();
        res.status(201).json({ message: "Transfer successful" });

    } catch (error) {
        if (session && session.inTransaction()) {
            await session.abortTransaction();
        }
        res.status(500).json({ message: error.message });
    }
    finally {
        if (session) {
            await session.endSession();
        }
    }
}

const getTransaction = async (req, res) => {
    const { accountNumber } = req.params;

    try{
        const account = await Account.findOne({
            accountNumber,
            user: req.user.id
        });

        if (!account) {
            return res.status(404).json({ message: "Account not found" });
        }

        const transactions = await Transaction.find({ account: account._id })
            .populate("relatedAccount", "accountNumber");

        res.status(200).json({ transactions });
        
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    transfer,
    getTransaction
}
