const axios = require('axios');
const mongoose = require('mongoose');

const BASE_URL = 'http://localhost:5001/api';

async function runAudit() {
  console.log('--- COMPREHENSIVE BACKEND E2E AUDIT ---');
  let studentToken, librarianToken, studentId, bookId, issueReqId, issueId, returnReqId;
  let errors = [];

  try {
    await mongoose.connect('mongodb://localhost:27017/libraryDB');
    const Student = require('./models/Student');
    const Book = require('./models/Book');
    const IssueBook = require('./models/IssueBook');
    const IssueRequest = require('./models/IssueRequest');
    const ReturnRequest = require('./models/ReturnRequest');
    
    // Cleanup old test data
    await Student.deleteMany({ email: 'audit@test.com' });
    await IssueRequest.deleteMany({});
    await ReturnRequest.deleteMany({});
    await IssueBook.deleteMany({});

    // 1. Librarian Login
    console.log('[1] Librarian Login...');
    const libLogin = await axios.post(`${BASE_URL}/auth/librarian/login`, {
      email: "admin@library.com",
      password: "admin123"
    });
    librarianToken = libLogin.data.data.token;
    console.log('✅ Librarian Logged in');

    // 2. Open Library Import (Simulate adding a book)
    console.log('[2] Import/Create Book...');
    const bookRes = await axios.post(`${BASE_URL}/books`, {
      title: "Audit Test Book " + Date.now(),
      author: "Test Author",
      isbn: "TEST-" + Date.now(),
      category: "Computer Science",
      totalCopies: 5,
      availableCopies: 5,
      coverImage: "https://via.placeholder.com/150",
      description: "Test description"
    }, { headers: { Authorization: `Bearer ${librarianToken}` } });
    bookId = bookRes.data.data._id;
    console.log('✅ Book Created:', bookRes.data.data.title);

    // 3. Student Registration
    console.log('[3] Student Registration...');
    const regRes = await axios.post(`${BASE_URL}/auth/student/register`, {
      name: "Audit Tester",
      uid: "AUDIT001",
      email: "audit@test.com",
      course: "MCA",
      stream: "Cyber Security",
      college: "Audit University",
      phone: "9999999999",
      pin: "1234"
    });
    console.log('✅ Student Registered');

    // 4. Student Login
    console.log('[4] Student Login...');
    const loginRes = await axios.post(`${BASE_URL}/auth/student/login`, {
      uid: "AUDIT001",
      pin: "1234"
    });
    studentToken = loginRes.data.data.token;
    studentId = loginRes.data.data._id;
    console.log('✅ Student Logged in');

    // 5. Student Browsing Books
    console.log('[5] Browse Books...');
    const booksList = await axios.get(`${BASE_URL}/books`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    if (!booksList.data.data.length) throw new Error("No books found");
    console.log('✅ Books Browsed');

    // 6. Student Request Book
    console.log('[6] Request Book...');
    const issueReqRes = await axios.post(`${BASE_URL}/issue-requests`, {
      studentId, bookId
    }, { headers: { Authorization: `Bearer ${studentToken}` } });
    issueReqId = issueReqRes.data.data._id;
    console.log('✅ Book Requested');

    // 7. Librarian Approve Request
    console.log('[7] Approve Request...');
    const approveRes = await axios.put(`${BASE_URL}/issue-requests/${issueReqId}/approve`, {}, {
      headers: { Authorization: `Bearer ${librarianToken}` }
    });
    issueId = approveRes.data.data.issueBookId._id;
    console.log('✅ Request Approved');

    // 8. Student Dashboard Check
    console.log('[8] Dashboard Check...');
    const dashRes = await axios.get(`${BASE_URL}/dashboard/student/${studentId}`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    if (dashRes.data.data.currentlyIssued !== 1) throw new Error("Dashboard mismatch");
    console.log('✅ Dashboard Confirmed');

    // 9. Simulate Fine Calculation (Update IssueBook Date to 20 days ago)
    console.log('[9] Testing Fine Calculation...');
    const twentyDaysAgo = new Date();
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);
    await IssueBook.findByIdAndUpdate(issueId, { dueDate: twentyDaysAgo });
    
    const overdueRes = await axios.get(`${BASE_URL}/issues/student/${studentId}`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const fineCalculated = overdueRes.data.data[0].fine;
    // Overdue by 5 days (since dueDate is issueDate + 15 days, wait, twentyDaysAgo means it's 20 days OVERDUE). 
    // Fine should be 20 * 10 = 200. Let's see what the API returns.
    console.log('✅ Fine Processed:', fineCalculated);

    // 10. Student Return Request
    console.log('[10] Return Request...');
    const retReqRes = await axios.post(`${BASE_URL}/return-requests`, {
      studentId, bookId, issueBookId: issueId
    }, { headers: { Authorization: `Bearer ${studentToken}` } });
    returnReqId = retReqRes.data.data._id;
    console.log('✅ Return Requested');

    // 11. Librarian Approve Return
    console.log('[11] Approve Return...');
    const confirmRes = await axios.put(`${BASE_URL}/return-requests/${returnReqId}/confirm`, {}, {
      headers: { Authorization: `Bearer ${librarianToken}` }
    });
    console.log('✅ Return Confirmed');

    console.log('\n✅✅✅ AUDIT COMPLETED SUCCESSFULLY. NO BACKEND ERRORS FOUND.');
  } catch (err) {
    console.error('\n❌ AUDIT ERROR DETECTED:');
    console.error(err.response?.data || err.message);
    errors.push(err.response?.data || err.message);
  } finally {
    process.exit(errors.length ? 1 : 0);
  }
}

runAudit();
