const express = require('express');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.post('/', protect, async (req, res) => {
    try {
        const { amount, type, date } = req.body;
        if (amount === undefined || !type || !date) {
            return res.status(400).json({ message: 'Please provide amount, type, and date' });
        }

        const transaction = await Transaction.create({
            userId: req.user.id,
            amount,
            type,
            date
        });

        res.status(201).json(transaction);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

router.delete('/:id', protect, async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

        if (transaction.userId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'User not authorized to delete this transaction' });
        }

        await transaction.deleteOne();
        res.json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Settings Update embedded in transactions API file for brevity, or we can make a user route
router.put('/profile', protect, async (req, res) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(req.user.id);
        if (user) {
            user.name = req.body.name || user.name;
            if (req.body.settings) user.settings = req.body.settings;

            const updatedUser = await user.save();
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email
            });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
