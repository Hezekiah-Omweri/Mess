import mongoose from 'mongoose';
import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const seedUsers = async () => {
  try {
    // Connect to the database
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/semachat');
    console.log('Connected to MongoDB');

    // Check if test user already exists
    const testEmail = 'test@example.com';
    const existingUser = await User.findOne({ email: testEmail });
    if (existingUser) {
      console.log('Test user already exists. Skipping seeding.');
      process.exit(0);
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create test user
    const testUser = await User.create({
      name: 'Test User',
      username: 'testuser',
      email: testEmail,
      password: hashedPassword,
      phone: '1234567890',
      country: 'US',
      role: 'user'
    });

    console.log('Test user created successfully!');
    console.log(`Email: ${testUser.email}`);
    console.log(`Password: password123`);
    console.log('You can now login with these credentials.');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();
