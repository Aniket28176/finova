
const User = require("../models/user");
const Account = require("../models/Accounts");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const register = async (req, res) => {
    return res.status(403).json({
        message: "Public registration is disabled. Contact bank administration."
    });
}

const login = async (req, res) => {
    const { accountNumber, email, password } = req.body;

    try {
        let user;
        let account;

        if (accountNumber) {
            account = await Account.findOne({ accountNumber });

            if (!account) {
                return res.status(404).json({ message: "Account not found" });
            }

            if (account.status !== "active") {
                return res.status(403).json({ message: "Account is inactive" });
            }

            user = await User.findById(account.user);

            if (!user || user.role !== "customer" || !user.isActive) {
                return res.status(403).json({ message: "Access denied" });
            }

            if (!user.password) {
                return res.status(403).json({ message: "Password not set. Contact bank administration." });
            }

        } else if (email) {
            user = await User.findOne({ email });

            if (!user || user.role !== "admin" || !user.isActive) {
                return res.status(401).json({ message: "Invalid credentials" });
            }
        } else {
            return res.status(400).json({ message: "Account number or email is required" });
        }

        if (!password) {
            return res.status(400).json({ message: "Password is required" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
        const isProd = process.env.NODE_ENV === "production";
        res.cookie("token", token, {
            httpOnly: true,
            maxAge: 3600000,
            sameSite: isProd ? "none" : "lax",
            secure: isProd,
        });
        res.json({
            message: "Login successful",
            role: user.role
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

const logout = (req, res) => {
    const isProd = process.env.NODE_ENV === "production";
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,
    });
    res.json({ message: "Logout successful" });
}

const getCurrentUser = async (req, res) => {
    try{
        const token = req.cookies?.token;
        if (!token) {
            return res.status(401).json({ message: "No token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if (!user || !user.isActive) {
            return res.status(404).json({ message: "User not found or inactive" });
        }

        res.json(user);

    }catch(error){
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}

const adminRegister = async (req, res) => {
    const { name, email, password, adminSecret } = req.body;

    try {
        if (!name || !email || !password || !adminSecret) {
            return res.status(400).json({message: "All fields are required"});
        }

        if (adminSecret !== process.env.ADMIN_SECRET) {
            return res.status(403).json({message: "Invalid admin secret" });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({message: "User already exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newAdmin = new User({
            name,
            email,
            password: hashedPassword,
            role: "admin",
            isAdmin: true,
            isPasswordSet: true
        });

        await newAdmin.save();

        res.status(201).json({
            message: "Admin registered successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    register,
    login,
    logout,
    getCurrentUser,
    adminRegister
}
