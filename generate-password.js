const bcrypt = require('bcryptjs');

const password = 'secret123'; // Change this to any password you want

bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Password:', password);
    console.log('Hashed:', hash);
    console.log('\nCopy the hashed password and update it in MongoDB Compass');
  }
});