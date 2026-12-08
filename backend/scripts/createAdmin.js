require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');

const [name, email, password] = process.argv.slice(2);

const run = async () => {
  if (!name || !email || !password) {
    console.error('Usage: node scripts/createAdmin.js <name> <email> <password>');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  const cleanEmail = email.trim().toLowerCase();

  if (await User.exists({ email: cleanEmail })) {
    console.error('A user with this email already exists');
    await mongoose.disconnect();
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ name: name.trim(), email: cleanEmail, passwordHash, role: 'admin' });

  console.log('Admin account created');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});