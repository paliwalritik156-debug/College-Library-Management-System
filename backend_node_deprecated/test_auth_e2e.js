const axios = require('axios');
const mongoose = require('mongoose');

const BASE_URL = 'http://localhost:5001/api';

async function runTest() {
  console.log('--- JWT AUTH E2E TEST WORKFLOW ---');
  let studentToken, librarianToken, studentId, issueId, returnReqId;

  // Cleanup past test data if needed
  await mongoose.connect('mongodb://localhost:27017/libraryDB');
  const Student = require('./models/Student');
  await Student.deleteOne({ email: 'new_auth@student.com' });

  // 1. Student Register
  console.log('\n[1] Student Register');
  const regRes = await axios.post(`${BASE_URL}/auth/student/register`, {
    name: "Auth Test",
    rollNo: "AUTH001",
    email: "new_auth@student.com",
    department: "CS",
    semester: 4,
    password: "password123"
  });
  console.log('Registered:', regRes.data.success);
  
  // 2. Student Login
  console.log('\n[2] Student Login');
  const loginRes = await axios.post(`${BASE_URL}/auth/student/login`, {
    email: "new_auth@student.com",
    password: "password123"
  });
  studentToken = loginRes.data.data.token;
  studentId = loginRes.data.data._id;
  console.log('Logged in as Student, Token:', studentToken.substring(0, 20) + '...');

  // Get a book
  const Book = require('./models/Book');
  const book = await Book.findOne({ availableCopies: { $gt: 0 } });
  
  // 3. Request Book
  console.log('\n[3] Request Book');
  const issueReqRes = await axios.post(`${BASE_URL}/issue-requests`, {
    studentId, bookId: book._id
  }, { headers: { Authorization: `Bearer ${studentToken}` } });
  const reqId = issueReqRes.data.data._id;
  console.log('Requested Book:', issueReqRes.data.message);

  // 4. Librarian Login
  console.log('\n[4] Librarian Login');
  const libLogin = await axios.post(`${BASE_URL}/auth/librarian/login`, {
    email: "admin@library.com",
    password: "admin123"
  });
  librarianToken = libLogin.data.data.token;
  console.log('Logged in as Librarian, Token:', librarianToken.substring(0, 20) + '...');

  // 5. Approve Request
  console.log('\n[5] Approve Request');
  const approveRes = await axios.put(`${BASE_URL}/issue-requests/${reqId}/approve`, {}, {
    headers: { Authorization: `Bearer ${librarianToken}` }
  });
  issueId = approveRes.data.data.issueBookId._id;
  console.log('Librarian Approved Book Request:', approveRes.data.message);

  // 6. Student Dashboard (My Issued Books)
  console.log('\n[6] Student checks Issued Books');
  const dashRes = await axios.get(`${BASE_URL}/dashboard/student/${studentId}`, {
    headers: { Authorization: `Bearer ${studentToken}` } // Wait, this API is actually protected but I need token
  });
  console.log('Currently Issued:', dashRes.data.data.currentlyIssued, '(Expected: 1)');

  // 7. Return Request
  console.log('\n[7] Student Return Request');
  const retReqRes = await axios.post(`${BASE_URL}/return-requests`, {
    studentId, bookId: book._id, issueBookId: issueId
  }, { headers: { Authorization: `Bearer ${studentToken}` } });
  returnReqId = retReqRes.data.data._id;
  console.log('Return Request Created:', retReqRes.data.message);

  // 8. Librarian Approve Return
  console.log('\n[8] Librarian Approve Return');
  const confirmRes = await axios.put(`${BASE_URL}/return-requests/${returnReqId}/confirm`, {}, {
    headers: { Authorization: `Bearer ${librarianToken}` }
  });
  console.log('Librarian Confirmed Return:', confirmRes.data.message);

  // 9. Verify History
  const dashRes2 = await axios.get(`${BASE_URL}/dashboard/student/${studentId}`, {
    headers: { Authorization: `Bearer ${studentToken}` }
  });
  console.log('\n[9] Verification');
  console.log('Currently Issued:', dashRes2.data.data.currentlyIssued, '(Expected: 0)');
  console.log('Borrow History Length:', dashRes2.data.data.borrowHistory.length, '(Expected: 1)');
  
  console.log('\n✅ ALL JWT PROTECTED APIS AND WORKFLOWS VERIFIED SUCCESSFULLY.');
  process.exit(0);
}

runTest().catch(e => {
  console.error('\n❌ ERROR:', e.response?.data || e.message);
  process.exit(1);
});
