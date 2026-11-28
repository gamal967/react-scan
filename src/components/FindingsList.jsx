import { ArrowSquareOut as ArrowUpRight, CaretRight as ChevronRight, Circle } from '@phosphor-icons/react';

const severityLabel = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low', informational: 'Info' };

export function FindingRow({ finding, onSelect }) {
  return (
    <button className="finding-row" type="button" onClick={() => onSelect(finding)} aria-label={`View ${finding.severity} finding: ${finding.title}`}>
      <span className={`severity-icon ${finding.severity}`}><Circle size={17} weight="fill" /></span>
      <span className="finding-main"><span className="finding-title">{finding.title}</span><span className="finding-resource">{finding.resourceId} <span className="resource-separator">·</span> {finding.service}</span></span>
      <span className={`severity-badge ${finding.severity}`}>{severityLabel[finding.severity]}</span>
      <span className="finding-region">{finding.region}</span>
      <span className="finding-date">{new Date(`${finding.firstSeen}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
      <ChevronRight className="row-chevron" size={17} />
    </button>
  );
}

export default function FindingsList({ findings, onSelect }) {
  if (!findings.length) {
    return <div className="empty-state"><span className="empty-icon"><Circle size={22} /></span><h3>No findings match</h3><p>Try a different severity or search term.</p></div>;
  }
  return (
    <>
      <div className="findings-table-head"><span>FINDING</span><span>SEVERITY</span><span>REGION</span><span>FIRST SEEN</span><span /></div>
      <div className="finding-list">{findings.map((finding) => <FindingRow key={finding.id} finding={finding} onSelect={onSelect} />)}</div>
      <div className="list-footer"><span>Showing <strong>{findings.length}</strong> of <strong>{findings.length}</strong> results</span><span className="sample-footnote"><ArrowUpRight size={13} /> Final scan results</span></div>
    </>
  );
}
