function KpiCard({ title, value, icon = "bi-bar-chart", trend = [35, 55, 45, 60, 70], accent = "var(--bs-primary)" }) {
  return (
    <div className="card shadow-soft border-0 h-100">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <p className="text-muted mb-1 small">{title}</p>
            <h3 className="fw-bold mb-0">{value}</h3>
          </div>
          <div className="kpi-icon-box">
            <i className={`bi ${icon}`} />
          </div>
        </div>
        <div className="sparkline mt-3">
          {trend.map((point, idx) => (
            <span key={`${title}-${idx}`} style={{ height: `${point}%`, backgroundColor: accent }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default KpiCard;

