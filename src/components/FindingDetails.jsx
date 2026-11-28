import { useEffect } from 'react';
import { Warning as AlertTriangle, ArrowSquareOut as ArrowUpRight, Check, Copy, X } from '@phosphor-icons/react';

const labels = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low', informational: 'Informational' };

export default function FindingDetails({ finding, onClose }) {
  useEffect(() => {
    const handleKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="details-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div className="dialog-top"><span className="dialog-kicker">FINDING DETAILS</span><button className="icon-button" type="button" aria-label="Close details" onClick={onClose}><X size={19} /></button></div>
        <div className="detail-title-row"><span className={`severity-icon large ${finding.severity}`}><AlertTriangle size={19} /></span><div><span className={`severity-badge ${finding.severity}`}>{labels[finding.severity]}</span><h2 id="detail-title">{finding.title}</h2></div></div>
        <p className="detail-summary">{finding.summary}</p>
        <div className="detail-section"><h3>Resource</h3><dl className="detail-grid">
          <div><dt>Resource ID</dt><dd>{finding.resourceId}</dd></div><div><dt>Service</dt><dd>{finding.service}</dd></div>
          <div><dt>Region</dt><dd>{finding.region}</dd></div><div><dt>First seen</dt><dd>{new Date(`${finding.firstSeen}T00:00:00`).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</dd></div>
          <div className="wide-detail"><dt>Resource type</dt><dd>{finding.resourceType}</dd></div>
        </dl></div>
        <div className="recommendation"><div className="recommendation-heading"><span className="recommendation-check"><Check size={14} /></span><h3>Recommended action</h3></div><p>{finding.recommendation}</p></div>
        <div className="dialog-bottom"><span>Rule ID <code>{finding.ruleId}</code></span><button type="button" className="text-button" onClick={() => navigator.clipboard?.writeText(finding.resourceId)}><Copy size={14} /> Copy resource ID</button></div>
        <span className="detail-demo-note"><ArrowUpRight size={13} /> Example data for demonstration only</span>
      </section>
    </div>
  );
}
