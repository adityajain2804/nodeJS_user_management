/**
 * Script to fix corrupted passwords in the database
 * Run this ONCE after fixing the user.model.js bug
 * 
 * This will prompt each user to set a new password through the reset flow
 * OR delete and recreate test users
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./src/models/user.model');

async function fixPasswords() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Find all users
    const users = await User.find({}).select('+password');
    console.log(`📊 Found ${users.length} users in database`);

    let fixed = 0;
    let skipped = 0;

    for (const user of users) {
      // Check if password looks corrupted (Promise object shows as [object Promise])
      const passwordStr = String(user.password);
      
      if (passwordStr === '[object Promise]' || passwordStr.includes('Promise')) {
        console.log(`\n❌ User: ${user.email} - Password is corrupted`);
        console.log(`   Setting temporary password: "temp123456"`);
        
        // Set a temporary password that they can use to login and change
        user.password = 'temp123456';
        await user.save();
        
        console.log(`   ✅ Fixed! User can now login with password: temp123456`);
        fixed++;
      } else if (passwordStr.startsWith('$2a$') || passwordStr.startsWith('$2b$')) {
        console.log(`✓ User: ${user.email} - Password is valid (bcrypt hash)`);
        skipped++;
      } else {
        console.log(`\n⚠️  User: ${user.email} - Password format unknown`);
        console.log(`   Current format: ${passwordStr.substring(0, 20)}...`);
        console.log(`   Setting temporary password: "temp123456"`);
        
        user.password = 'temp123456';
        await user.save();
        
        console.log(`   ✅ Fixed! User can now login with password: temp123456`);
        fixed++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📋 SUMMARY:');
    console.log(`   ✅ Fixed: ${fixed} users`);
    console.log(`   ✓ Already valid: ${skipped} users`);
    console.log('='.repeat(60));
    
    if (fixed > 0) {
      console.log('\n⚠️  IMPORTANT:');
      console.log('   Users with fixed passwords can now login with:');
      console.log('   Password: temp123456');
      console.log('   They should change it immediately after login!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixPasswords();
