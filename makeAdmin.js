// Gives the admin role to a user who has already registered.
// Run it with: npm run make-admin -- someone@example.com
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const email = process.argv[2];

if (!email) {
    console.error('Usage: npm run make-admin -- <email>');
    process.exit(1);
}

await mongoose.connect(process.env.MongoDB_URL || 'mongodb://127.0.0.1:27017/ecommerceDB');

const user = await User.findOneAndUpdate({ email: email.toLowerCase() }, { role: 'admin' });
console.log(user ? `${user.email} is now an admin` : `No user found with the email ${email}`);

await mongoose.disconnect();
