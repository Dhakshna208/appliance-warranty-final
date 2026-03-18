const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const Appliance = require('../models/Appliance');
const { protect } = require('../middleware/auth');

// @route   GET /api/appliances
// @desc    Get all appliances for logged in user
router.get('/', protect, async (req, res) => {
    try {
        const appliances = await Appliance.find({ userId: req.user.id });
        res.json(appliances);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   POST /api/appliances
// @desc    Add new appliance
router.post('/', protect, async (req, res) => {
    const { name, model, serialNumber, purchaseDate, warrantyExpiry, coverageDetails } = req.body;

    try {
        const appliance = new Appliance({
            userId: req.user.id,
            name,
            model,
            serialNumber,
            purchaseDate,
            warrantyExpiry,
            coverageDetails
        });

        // Generate QR Code URL
        // In a real app, this would be the frontend URL that handles the scan
        const scanUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/appliance/${appliance.uniqueId}`;
        const qrCodeDataUrl = await QRCode.toDataURL(scanUrl);
        appliance.qrCodeUrl = qrCodeDataUrl; // Store the Data URL directly or upload to cloud storage

        const createdAppliance = await appliance.save();
        res.status(201).json(createdAppliance);
    } catch (error) {
        console.error('Appliance Creation Error:', error);
        res.status(500).json({ message: 'Failed to create appliance' });
    }
});

// @route   GET /api/appliances/:uniqueId
// @desc    Public access for QR Scan
router.get('/:uniqueId', async (req, res) => {
    try {
        // Find by uniqueId for public access
        const appliance = await Appliance.findOne({ uniqueId: req.params.uniqueId })
            .select('-userId -__v'); // Exclude sensitive user ID maybe? Or keep it specific.

        if (!appliance) {
            return res.status(404).json({ message: 'Appliance not found' });
        }
        res.json(appliance);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   GET /api/appliances/detail/:id
// @desc    Get full details (auth required)
router.get('/detail/:id', protect, async (req, res) => {
    try {
        const appliance = await Appliance.findById(req.params.id);
        if (!appliance || appliance.userId.toString() !== req.user.id) {
            return res.status(404).json({ message: 'Appliance not found' });
        }
        res.json(appliance);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @route   PATCH /api/appliances/:id
// @desc    Update details or add service log
router.patch('/:id', protect, async (req, res) => {
    const { serviceLog, status, ...updates } = req.body;

    try {
        const appliance = await Appliance.findById(req.params.id);
        if (!appliance || appliance.userId.toString() !== req.user.id) {
            return res.status(404).json({ message: 'Appliance not found' });
        }

        if (serviceLog) {
            appliance.serviceHistory.push(serviceLog);
        }

        if (status) appliance.status = status;

        // Apply other updates
        Object.keys(updates).forEach(key => {
            appliance[key] = updates[key];
        });

        const updatedAppliance = await appliance.save();
        res.json(updatedAppliance);
    } catch (error) {
        res.status(500).json({ message: 'Update failed' });
    }
});

module.exports = router;
