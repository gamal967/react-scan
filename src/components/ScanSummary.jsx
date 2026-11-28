import { Warning as AlertTriangle, ShieldWarning as ShieldAlert, ShieldCheck, MagnifyingGlass as ScanSearch } from '@phosphor-icons/react';

const cards = [
  { key: 'critical', label: 'Critical', icon: ShieldAlert, color: 'red' },
  { key: 'high', label: 'High risk', icon: AlertTriangle, color: 'orange' },
  { key: 'medium', label: 'Medium risk', icon: ScanSearch, color: 'amber' },
  { key: 'low', label: 'Low risk', icon: ShieldCheck, color: 'green' },
];

export default function ScanSummary({ findings }) {
  const counts = Object.fromEntries(cards.map(({ key }) => [key, findings.filter((item) => item.severity === key).length]));
  const total = findings.filter((item) => item.severity !== 'informational').length;
  return (
    <section aria-label="Findings summary">
      <div className="section-heading summary-heading">
        <div><h2>Security overview</h2><p>Summary of findings from the completed scans.</p></div>
        <span className="updated-label"><span className="status-dot" /> Just now</span>
      </div>
      <div className="summary-grid">
        <article className="summary-card total-card">
          <div className="summary-card-top"><span className="summary-icon total-icon"><ScanSearch size={18} /></span><span className="summary-caption">TOTAL FINDINGS</span></div>
          <div className="summary-number">{total}<span className="summary-unit"> findings</span></div>
          <div className="summary-foot">Across all monitored services</div>
        </article>
        {cards.map(({ key, label, icon: Icon, color }) => (
          <article className="summary-card" key={key}>
            <div className="summary-card-top"><span className={`summary-icon ${color}`}><Icon size={18} /></span><span className="summary-caption">{label.toUpperCase()}</span></div>
            <div className="summary-number">{counts[key]}</div>
            <div className="summary-foot">{counts[key] === 1 ? 'Issue needs' : 'Issues need'} attention</div>
          </article>
        ))}
      </div>
    </section>
  );
}
