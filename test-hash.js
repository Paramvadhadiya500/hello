const bcrypt = require('bcryptjs');

const password = 'secret123';
const hash = '$2b$10$mnA3YdtZWqbyWB.amiMaWuqTWINlslpEkSb8asptRwMKlaYIXrzNm';

bcrypt.compare(password, hash, (err, result) => {
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('Match:', result);
  
  if (result) {
    console.log('✅ Password matches hash!');
  } else {
    console.log('❌ Password does NOT match hash');
    console.log('Generating new hash for secret123...');
    
    bcrypt.hash('secret123', 10, (err, newHash) => {
      console.log('New hash:', newHash);
      console.log('Update this in MongoDB Compass');
    });
  }
});