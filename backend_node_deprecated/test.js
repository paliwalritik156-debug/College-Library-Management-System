const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/libraryDB').then(async () => {
  const Book = require('./models/Book');
  const count = await Book.countDocuments();
  const countAvailable = await Book.countDocuments({ availableCopies: { $gt: 0 } });
  const book = await Book.findOne();
  console.log('Total books:', count);
  console.log('Available books:', countAvailable);
  console.log('Sample book:', book);
  process.exit(0);
});
