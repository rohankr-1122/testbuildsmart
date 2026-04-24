function LoadingState({ text = "Loading..." }) {
  return (
    <div className="d-flex align-items-center justify-content-center py-5 gap-3">
      <div className="spinner-border text-warning" role="status" />
      <span className="text-secondary">{text}</span>
    </div>
  );
}

export default LoadingState;

