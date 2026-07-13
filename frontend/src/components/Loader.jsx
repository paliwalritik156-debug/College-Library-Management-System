import "./Loader.css";

const Loader = ({ text = "Loading...", size = "md", fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="loader-page">
        <div className="loader-logo">📖</div>
        <div className={`loader-ring ring-${size}`} />
        <p className="loader-text">{text}</p>
      </div>
    );
  }
  return (
    <div className="loader-wrap">
      <div className={`loader-ring ring-${size}`} />
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
};

export default Loader;
