
const mongoose = require('mongoose');

const BeneficiarySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    accountNumber: {
        type: String,
        required: true,
        trim: true
    },
    bankName: {
        type: String,
        required: true,
        trim: true
    },
    ifscCode: {
        type: String,
        required: true,
        trim: true,
        uppercase: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

BeneficiarySchema.index(
    { user: 1, accountNumber: 1 },
    { unique: true }
);

module.exports = mongoose.model('Beneficiary', BeneficiarySchema);
