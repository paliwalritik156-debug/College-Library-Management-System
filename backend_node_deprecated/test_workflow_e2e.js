const mongoose = require('mongoose');
const axios = require('axios');
mongoose.connect('mongodb://localhost:27017/libraryDB').then(async () => {
  const Student = require('./models/Student');
  const Book = require('./models/Book');
  
  let student = await Student.findOne();
  if(!student){
    student = await Student.create({name:'Test2', rollNo:'T02', email:'t2@t.com', department:'CS', semester:2});
  }
  
  const book = await Book.findOne({availableCopies: {$gt: 0}});
  console.log('--- TEST E2E WORKFLOW ---');
  console.log('Book found:', book.title, '| Copies:', book.availableCopies);
  console.log('Student found:', student.name, '| Issued:', student.issuedBooks.length);
  
  // 1. Student Requests Book
  const issueReqRes = await axios.post('http://localhost:5001/api/issue-requests', {
    studentId: student._id.toString(),
    bookId: book._id.toString()
  });
  console.log('\n[Student] Book Request Created:', issueReqRes.data.message);
  const reqId = issueReqRes.data.data._id;
  
  // 2. Librarian Approves Request
  const approveRes = await axios.put('http://localhost:5001/api/issue-requests/' + reqId + '/approve');
  console.log('[Librarian] Book Approved:', approveRes.data.message);
  const issueId = approveRes.data.data.issueBookId._id;
  
  // Verify counts
  const bookAfterIssue = await Book.findById(book._id);
  const studentAfterIssue = await Student.findById(student._id);
  console.log(`[Verify] Copies: ${bookAfterIssue.availableCopies} (Expected: ${book.availableCopies - 1})`);
  console.log(`[Verify] Student Issued: ${studentAfterIssue.issuedBooks.length} (Expected: ${student.issuedBooks.length + 1})`);
  
  // 3. Student Return Request
  const retReqRes = await axios.post('http://localhost:5001/api/return-requests', {
    studentId: student._id.toString(),
    bookId: book._id.toString(),
    issueBookId: issueId.toString()
  });
  console.log('\n[Student] Return Request Created:', retReqRes.data.message);
  const retReqId = retReqRes.data.data._id;
  
  // 4. Librarian Confirms Return
  const confirmRes = await axios.put('http://localhost:5001/api/return-requests/' + retReqId + '/confirm');
  console.log('[Librarian] Return Confirmed:', confirmRes.data.message);
  
  // Verify final counts
  const bookAfterReturn = await Book.findById(book._id);
  const studentAfterReturn = await Student.findById(student._id);
  console.log(`[Verify] Copies: ${bookAfterReturn.availableCopies} (Expected: ${book.availableCopies})`);
  console.log(`[Verify] Student Issued: ${studentAfterReturn.issuedBooks.length} (Expected: ${student.issuedBooks.length})`);
  
  // 5. Dashboard checks
  const dashRes = await axios.get('http://localhost:5001/api/dashboard/admin');
  console.log('\n[Dashboard] Pending Book Reqs:', dashRes.data.data.pendingBookRequests);
  console.log('[Dashboard] Pending Return Reqs:', dashRes.data.data.pendingReturnRequests);

  process.exit(0);
}).catch(e => {
  console.error(e.response?.data || e.message);
  process.exit(1);
});
