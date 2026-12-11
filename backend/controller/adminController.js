
const User = require("../models/user");
const Account = require("../models/Accounts");
const Transaction = require("../models/Transaction");
const mongoose = require("mongoose");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const verifyAccountPassword = async (accountNumber, userPassword) => {
    if (!accountNumber || !userPassword) {
        return { ok: false, status: 400, message: "Account number and user password are required" };
    }
    const account = await Account.findOne({ accountNumber }).populate("user", "name email phone aadhaarNumber role isActive password");
    if (!account) return { ok: false, status: 404, message: "Account not found" };
    if (!account.user || account.user.role !== "customer") {
        return { ok: false, status: 404, message: "Customer account not found" };
    }
    const match = await bcrypt.compare(String(userPassword), account.user.password || "");
    if (!match) return { ok: false, status: 401, message: "Invalid user password" };
    return { ok: true, account };
};

const getAllUsers = async (req, res) => {
    try{
        const users = await User.find().select("-password");
        res.json(users);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

const getAllAccounts = async (req, res) => {
    try{
        const filter = {};
        if (req.query.status && req.query.status !== "all") {
            filter.status = req.query.status;
        }
        // Basic list (no sensitive details). Full details require user password via /accounts/access.
        const accounts = await Account.find(filter).populate("user", "name email role isActive");
        res.json(accounts.map((a) => ({
            _id: a._id,
            accountNumber: a.accountNumber,
            accountType: a.accountType,
            status: a.status,
            user: a.user ? { _id: a.user._id, name: a.user.name, email: a.user.email } : null
        })));
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

const accessAccount = async (req, res) => {
    try {
        const { accountNumber, userPassword } = req.body;
        const result = await verifyAccountPassword(accountNumber, userPassword);
        if (!result.ok) {
            return res.status(result.status).json({ message: result.message });
        }
        const account = result.account;
        const transactions = await Transaction.find({ account: account._id })
            .populate("relatedAccount", "accountNumber")
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            message: "Account access granted",
            account: {
                _id: account._id,
                accountNumber: account.accountNumber,
                accountType: account.accountType,
                status: account.status,
                balance: account.balance,
                user: {
                    name: account.user.name,
                    email: account.user.email,
                    phone: account.user.phone,
                    aadhaarNumber: account.user.aadhaarNumber
                }
            },
            transactions
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const getAllTransactions = async (req, res) => {
    try{
        // Return minimal transaction list (no admin-wide sensitive details exposed by default UI).
        const transactions = await Transaction.find()
            .populate("account", "accountNumber")
            .populate("relatedAccount", "accountNumber")
            .sort({ createdAt: -1 })
            .limit(20);
        res.json(transactions);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

const deleteUser = async (req, res) => {
    try{
        const user = await User.findById(req.params.id);
        if(!user){
            return res.status(404).json({ message: "User not found" });
        }
        await User.findByIdAndDelete(req.params.id);
        res.json({ message: "User deleted successfully" });
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

const toggleAccountStatus = async (req, res) => {
    try{
        const account = await Account.findById(req.params.id);
        if(!account){
            return res.status(404).json({ message: "Account not found" });
        }
        account.status = account.status === "active" ? "inactive" : "active";
        await account.save();
        res.json({ message: "Account status updated successfully" });
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

const deposit = async (req, res) => {
    try {
        const { accountNumber, amount, userPassword } = req.body;
        const auth = await verifyAccountPassword(accountNumber, userPassword);
        if (!auth.ok) {
            return res.status(auth.status).json({ message: auth.message });
        }

        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ message: "Invalid amount" });
        }

        const session = await mongoose.startSession();
        session.startTransaction();
        try {
            const account = await Account.findOne({ accountNumber }).session(session);
            if (!account) {
                await session.abortTransaction();
                return res.status(404).json({ message: "Account not found" });
            }
            if (account.status !== "active") {
                await session.abortTransaction();
                return res.status(400).json({ message: "Account is inactive" });
            }

            account.balance += numericAmount;
            await account.save({ session });

            await Transaction.create([{
                account: account._id,
                amount: numericAmount,
                type: "DEPOSIT",
                reference: crypto.randomUUID(),
                description: `Cash deposit by admin ${req.user.id}`
            }], { session, ordered: true });

            await session.commitTransaction();
            return res.json({ message: "Money deposited successfully" });
        } catch (error) {
            await session.abortTransaction();
            return res.status(500).json({ message: error.message });
        } finally {
            await session.endSession();
        }
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const withdraw = async (req, res) => {
    try {
        const { accountNumber, amount, userPassword } = req.body;
        const auth = await verifyAccountPassword(accountNumber, userPassword);
        if (!auth.ok) {
            return res.status(auth.status).json({ message: auth.message });
        }

        const numericAmount = Number(amount);
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ message: "Invalid amount" });
        }

        const session = await mongoose.startSession();
        session.startTransaction();
        try {
            const account = await Account.findOne({ accountNumber }).session(session);
            if (!account) {
                await session.abortTransaction();
                return res.status(404).json({ message: "Account not found" });
            }
            if (account.status !== "active") {
                await session.abortTransaction();
                return res.status(400).json({ message: "Account is inactive" });
            }
            if (account.balance < numericAmount) {
                await session.abortTransaction();
                return res.status(400).json({ message: "Insufficient funds" });
            }

            account.balance -= numericAmount;
            await account.save({ session });

            await Transaction.create([{
                account: account._id,
                amount: numericAmount,
                type: "WITHDRAWAL",
                reference: crypto.randomUUID(),
                description: `Cash withdrawal by admin ${req.user.id}`
            }], { session, ordered: true });

            await session.commitTransaction();
            return res.json({ message: "Money withdrawn successfully" });
        } catch (error) {
            await session.abortTransaction();
            return res.status(500).json({ message: error.message });
        } finally {
            await session.endSession();
        }
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllUsers,
    getAllAccounts,
    getAllTransactions,
    deleteUser,
    deposit,
    withdraw,
    toggleAccountStatus,
    accessAccount
}
