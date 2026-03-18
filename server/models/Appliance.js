const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const applianceSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    model: { type: String },
    serialNumber: { type: String },
    purchaseDate: { type: Date },
    warrantyExpiry: { type: Date, required: true },
    coverageDetails: {
        manufacturer: String,
        terms: String,
        contact: String
    },
    qrCodeUrl: { type: String },
    uniqueId: { type: String, default: uuidv4, unique: true },
    serviceHistory: [{
        date: { type: Date, default: Date.now },
        issue: String,
        technician: String,
        cost: Number,
        notes: String
    }],
    status: { type: String, enum: ['active', 'expired', 'inClaim'], default: 'active' },
    createdAt: { type: Date, default: Date.now }
});

// Update status based on expiry status logic can be handled in controller or a virtual
applianceSchema.methods.checkStatus = function () {
    if (this.warrantyExpiry < new Date()) {
        this.status = 'expired';
    } else {
        this.status = 'active';
    }
};

module.exports = mongoose.model('Appliance', applianceSchema);
