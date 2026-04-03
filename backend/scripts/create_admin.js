const mongoose = require('mongoose');
const User = require('../models/user');
require('dotenv').config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.DB_URL);
        console.log('Connected to MongoDB.');

        const adminEmail = 'admin@admin.com';
        const existingAdmin = await User.findOne({ email: adminEmail });

        if (existingAdmin) {
            console.log('Admin already exists.');
            process.exit(0);
        }

        const adminUser = new User({
            name: 'System Admin',
            email: adminEmail,
            password: 'admin123', // Will be hashed by pre-save hook
            role: 'admin',
            isVerified: true
        });

        await adminUser.save();
        console.log('Successfully created admin user!');
        console.log('Email: admin@admin.com');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
};

createAdmin();
