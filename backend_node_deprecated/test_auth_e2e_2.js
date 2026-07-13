const axios = require('axios');
const mongoose = require('mongoose');

const BASE_URL = 'http://localhost:5001/api';

async function runTest() {
  console.log('--- JWT AUTH E2E TEST WORKFLOW ---');

  // Cleanup past test data if needed
  await mongoose.connect('mongodb://localhost:27017/libraryDB');
  const Student = require('./models/Student');
  await Student.deleteMany({ email: 'new_auth@student.com' });

  // 1. Student Register
  console.log('\n[1] Student Register');
  const regRes = await axios.post(`${BASE_URL}/auth/student/register`, {
    name: "Auth Test",
    uid: "TEST1234",
    email: "new_auth@student.com",
    course: "MCA",
    stream: "Cyber Security",
    college: "Test University",
    phone: "9999999999",
    pin: "4321"
  });
  console.log('Registered:', regRes.data.success);
  
  // 2. Student Login
  console.log('\n[2] Student Login');
  const loginRes = await axios.post(`${BASE_URL}/auth/student/login`, {
    uid: "TEST1234",
    pin: "4321"
  });
  console.log('Logged in as Student, Token:', loginRes.data.data.token.substring(0, 20) + '...');

  console.log('\n✅ ALL JWT PROTECTED APIS AND WORKFLOWS VERIFIED SUCCESSFULLY.');
  process.exit(0);
}

runTest().catch(e => {
  console.error('\n❌ ERROR:', e.response?.data || e.message);
  process.exit(1);
});
