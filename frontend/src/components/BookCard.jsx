import "./BookCard.css";

const BookCard = ({ book, onRequest, onEdit, onDelete, mode = "librarian", activeData }) => {
  const available = book.availableCopies > 0;

  let buttonText = "📋 Request";
  let isDisabled = !available;
  let tooltip = "";

  if (mode === "student" && activeData) {
    if (activeData.issued.includes(book._id)) {
      isDisabled = true;
      buttonText = "Issued";
      tooltip = "You already have this book issued. Please return it before requesting again.";
    } else if (activeData.issueReqs.includes(book._id)) {
      isDisabled = true;
      buttonText = "Requested";
      tooltip = "You have already requested this book.";
    } else if (activeData.returnReqs.includes(book._id)) {
      isDisabled = true;
      buttonText = "Return Pending";
      tooltip = "Your return request is under review.";
    } else if (!available) {
      buttonText = "Unavailable";
    }
  } else if (!available) {
    buttonText = "Unavailable";
  }

  return (
    <div className="book-card" title={tooltip}>
      <div className="book-cover">
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling.style.display = "flex"; }}
          />
        ) : null}
        <div className="book-cover-placeholder" style={{ display: book.coverImage ? "none" : "flex" }}>
          📗
        </div>
        <div className={`book-avail-badge ${available ? "avail" : "unavail"}`}>
          {available ? `✓ ${book.availableCopies}` : "✗ Unavail"}
        </div>
      </div>

      <div className="book-body">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>
        <div className="book-tags">
          {book.category && <span className="book-tag">{book.category}</span>}
          {book.publishYear && <span className="book-tag">{book.publishYear}</span>}
        </div>
        <div className="book-copies">
          <span className="copies-val">{book.availableCopies}</span>/<span>{book.totalCopies}</span> copies
        </div>
      </div>

      <div className="book-footer">
        {mode === "student" ? (
          <button
            className="btn btn-student btn-sm"
            onClick={() => onRequest && onRequest(book)}
            disabled={isDisabled}
            title={tooltip}
          >
            {buttonText}
          </button>
        ) : (
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => onEdit && onEdit(book)}>✏️</button>
            <button className="btn btn-danger btn-sm" onClick={() => onDelete && onDelete(book._id)}>🗑️</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookCard;
