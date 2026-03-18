const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const reminderJob = require('./cron/reminders');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/appliances', require('./routes/appliances'));

// Cron Jobs
cron.schedule('0 9 * * *', () => { // Run every day at 9 AM
    console.log('Running daily warranty check...');
    reminderJob();
});

app.get('/', (req, res) => {
    res.send('Appliance Warranty Tracker API');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});
