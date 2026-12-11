
const Account = require("../models/Accounts");
const User = require("../models/user");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const generateAccountNumber = () => {
    return crypto.randomInt(1000000000, 9999999999).toString();
}

const createAccount = async (req, res) => {
    const { accountType, userId } = req.body;

    try {
        if (!userId) {
            return res.status(400).json({ message: "Customer ID required" });
        }

        const owner = await User.findById(userId);
        if (!owner || owner.role !== "customer" || !owner.isActive) {
            return res.status(404).json({ message: "Customer not found" });
        }

        let accountNumber;
        do {
            accountNumber = generateAccountNumber();
        } while (await Account.exists({ accountNumber }));

        const newAccount = new Account({
            user: userId,
            accountNumber,
            accountType
        });

        await newAccount.save();
        res.status(201).json({
            message: "Account created successfully",
            accountNumber
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createCustomerAccount = async (req, res) => {
    const { name, email, phone, aadhaarNumber, password, accountType } = req.body;

    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        if (!name || !email || !aadhaarNumber || !password) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Name, email, Aadhaar ID and password are required" });
        }

        const cleanAadhaar = String(aadhaarNumber).trim();
        const cleanEmail = String(email).trim().toLowerCase();
        if (!/^\d{12}$/.test(cleanAadhaar)) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Aadhaar ID must be 12 digits" });
        }
        if (String(password).length < 6) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const existingUser = await User.findOne({
            $or: [{ email: cleanEmail }, { aadhaarNumber: cleanAadhaar }]
        }).session(session);
        if (existingUser) {
            await session.abortTransaction();
            return res.status(400).json({ message: "Customer with this email or Aadhaar ID already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [newUser] = await User.create([{
            name: String(name).trim(),
            email: cleanEmail,
            phone: phone ? String(phone).trim() : undefined,
            aadhaarNumber: cleanAadhaar,
            password: hashedPassword,
            isPasswordSet: true,
            role: "customer",
            isAdmin: false,
            isActive: true
        }], { session, ordered: true });

        let accountNumber;
        do {
            accountNumber = generateAccountNumber();
        } while (await Account.exists({ accountNumber }));

        const [newAccount] = await Account.create([{
            user: newUser._id,
            accountNumber,
            accountType: accountType || "savings",
            status: "active"
        }], { session, ordered: true });

        await session.commitTransaction();
        res.status(201).json({
            message: "Customer account created successfully",
            customer: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                aadhaarNumber: newUser.aadhaarNumber
            },
            account: {
                id: newAccount._id,
                accountNumber: newAccount.accountNumber,
                accountType: newAccount.accountType,
                status: newAccount.status,
                balance: newAccount.balance
            }
        });
    } catch (error) {
        await session.abortTransaction();
        if (error?.code === 11000) {
            return res.status(400).json({ message: "Customer email, Aadhaar ID, or account number already exists" });
        }
        res.status(500).json({ message: error.message });
    } finally {
        await session.endSession();
    }
};

const getMyAccounts = async (req, res) => {
    try{
        const accounts = await Account.find({ user: req.user.id });
        res.json(accounts);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

const getAccountDetails = async (req, res) => {
    try{
        const account = await Account.findOne({
            _id: req.params.id,
            user: req.user.id
        });
        if (!account) {
            return res.status(404).json({ message: "Account not found" });
        }
        res.json(account);
    }catch(error){
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    createAccount,
    createCustomerAccount,
    getMyAccounts,
    getAccountDetails
}
