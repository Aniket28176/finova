
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    phone: {
        type: String
    },
    aadhaarNumber: {
        type: String,
        unique: true,
        sparse: true,
        trim: true
    },
    password: {
        type: String,
        default: null
    },
    isPasswordSet: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ['customer', 'employee', 'admin'],
        default: 'customer',
        required: true
    },
    isAdmin: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
});

const User = mongoose.model("User", userSchema);

module.exports = User;
