const mongoose = require('mongoose');

async function run() {
  // 1. Connect to MongoDB
  //    Replace 'myMessengerApp' with the name you want for your database.
  //    Mongoose will create this database for you if it doesn't exist.
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/myMessengerApp');
    console.log('✅ Database connected successfully!');
  } catch (error) {
    console.error('❌ Could not connect to the database!', error);
    process.exit(1); // Exit the process if connection fails
  }

  // 2. Define a Schema (the structure for your data)
  const userSchema = new mongoose.Schema({
    username: String,
    email: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now }
  });

  // 3. Create a Model
  //    Mongoose will create a collection called 'users' (plural and lowercase)
  const User = mongoose.model('User', userSchema);

  // 4. Create a new user document
  console.log('Creating a new user...');
  const newUser = new User({
    username: 'Sema',
    email: 'sema@example.com'
  });

  // 5. Save the user to the database
  try {
    // First, let's remove any old user with the same email to make this script re-runnable
    await User.deleteOne({ email: 'sema@example.com' });
    
    await newUser.save();
    console.log('👤 User saved successfully!');
  } catch (error) {
    console.error('Error saving user:', error);
  }

  // 6. Find the user to confirm it was saved
  try {
    const foundUser = await User.findOne({ email: 'sema@example.com' });
    if (foundUser) {
      console.log('🔍 Found user:', foundUser);
    } else {
      console.log('Could not find the user.');
    }
  } catch (error) {
    console.error('Error finding user:', error);
  }

  // 7. Close the connection when the script is done
  await mongoose.connection.close();
  console.log('Database connection closed.');
}

// Run the function and catch any errors
run().catch(console.error);
