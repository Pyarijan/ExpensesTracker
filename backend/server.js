require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const goalRoutes = require('./routes/goalRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', apiRoutes); // apiRoutes handles transactions and profile update
app.use('/api/goals', goalRoutes);

// Database connection
mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.log('MongoDB connected successfully');
}).catch((err) => {
    console.log('Database connection failed', err);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
