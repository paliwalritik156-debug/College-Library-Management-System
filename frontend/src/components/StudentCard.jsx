import "./StudentCard.css";

const StudentCard = ({ student, onClick, onEdit, onDelete }) => {
  const initials = student.name ? student.name.charAt(0).toUpperCase() : "?";

  return (
    <div className="student-card" onClick={() => onClick && onClick(student)}>
      <div className="s-avatar">{initials}</div>
      <div className="s-info">
        <div className="s-name">{student.name}</div>
        <div className="s-roll">{student.uid}</div>
        <div className="s-meta">
          <span>🎓 {student.course} ({student.stream})</span>
          <span>🏛 {student.college}</span>
        </div>
        <div className="s-email">✉️ {student.email}</div>
      </div>
      
      <div className="s-actions" onClick={(e) => e.stopPropagation()}>
        <button className="btn-icon" onClick={() => onEdit && onEdit(student)} title="Edit">
          <span className="material-icons-round">edit</span>
        </button>
        <button className="btn-icon btn-danger" onClick={() => onDelete && onDelete(student._id)} title="Delete">
          <span className="material-icons-round">delete</span>
        </button>
      </div>
    </div>
  );
};

export default StudentCard;
