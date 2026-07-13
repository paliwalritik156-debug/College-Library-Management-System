const mongoose = require('mongoose');
const axios = require('axios');
mongoose.connect('mongodb://localhost:27017/libraryDB').then(async () => {
  const Student = require('./models/Student');
  const Book = require('./models/Book');
  let student = await Student.findOne();
  if(!student){
    student = await Student.create({name:'Test', rollNo:'T01', email:'t@t.com', department:'CS', semester:1});
  }
  const book = await Book.findOne({availableCopies: {$gt: 0}});
  console.log('1. Book found:', book.title);
  
  const issueRes = await axios.post('http://localhost:5001/api/issues', {
    studentId: student._id.toString(),
    bookId: book._id.toString()
  });
  console.log('2. Issue Response:', issueRes.data.message);
  
  const issueId = issueRes.data.data._id;
  
  const issuedBooksRes = await axios.get('http://localhost:5001/api/issues/student/' + student._id);
  console.log('3. My Issued Books count:', issuedBooksRes.data.data.length);
  
  const lateDate = new Date();
  lateDate.setDate(lateDate.getDate() + 20); // 5 days late (15 days allowed)
  
  const returnRes = await axios.put('http://localhost:5001/api/issues/return/' + issueId, {
    returnDate: lateDate.toISOString()
  });
  console.log('4. Return Response:', returnRes.data.message, '| Fine:', returnRes.data.fine);
  
  const dashRes = await axios.get('http://localhost:5001/api/dashboard/student/' + student._id);
  console.log('5. Dashboard Stats: Total Fine =', dashRes.data.data.totalFine, 'Borrow History =', dashRes.data.data.borrowHistory.length);
  
  process.exit(0);
}).catch(e => {
  console.error(e.response?.data || e.message);
  process.exit(1);
});
