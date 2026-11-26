import { useMemo, useState } from 'react';
import { Bell, CheckCircle2, Cloud, Download, ShieldCheck } from 'lucide-react';
import AppHeader from './components/AppHeader.jsx';
import ScanIntro from './components/ScanIntro.jsx';
import AccountInput from './components/AccountInput.jsx';
import ScanSummary from './components/ScanSummary.jsx';
import FindingsToolbar from './components/FindingsToolbar.jsx';
import FindingsList from './components/FindingsList.jsx';
import FindingDetails from './components/FindingDetails.jsx';
import { mockFindings } from './data/mockFindings.js';
import { createScan, getScan } from './api/scans.js';

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

function normalizeDockerResults(scan) {
  const results = scan?.results;
  const rows = [];
  const add = (vulnerability, target = scan?.image || 'Docker image') => {
    const severity = String(vulnerability?.Severity || vulnerability?.severity || 'informational').toLowerCase();
    const normalizedSeverity = ['critical', 'high', 'medium', 'low'].includes(severity) ? severity : 'informational';
    const id = vulnerability?.VulnerabilityID || vulnerability?.id || vulnerability?.vulnerability?.id || `docker-${rows.length + 1}`;
    const pkg = vulnerability?.PkgName || vulnerability?.name || vulnerability?.artifact?.name || 'Package';
    const installed = vulnerability?.InstalledVersion || vulnerability?.version || vulnerability?.artifact?.version || '';
    rows.push({ id: `${id}-${rows.length}`, title: `${id}: ${pkg}`, severity: normalizedSeverity, service: 'Docker', resourceType: 'Container image', resourceId: target, region: 'Image scan', status: 'active', summary: vulnerability?.Description || vulnerability?.description || `Vulnerability detected in ${pkg}${installed ? ` (${installed})` : ''}.`, recommendation: vulnerability?.FixedVersion ? `Upgrade to version ${vulnerability.FixedVersion} or later.` : 'Review the vulnerability details and update or remove the affected package.', firstSeen: new Date(scan?.createdAt || Date.now()).toISOString().slice(0, 10), ruleId: id });
  };
  if (Array.isArray(results)) results.forEach((item) => add(item));
  else if (Array.isArray(results?.Results)) results.Results.forEach((target) => (target.Vulnerabilities || []).forEach((item) => add(item, target.Target || scan?.image)));
  else if (Array.isArray(results?.matches)) results.matches.forEach((item) => add(item.vulnerability || item, item.artifact?.name || scan?.image));
  return rows;
}

function toFindings(scan) {
  if (scan?.type === 'aws') return Array.isArray(scan.results) ? scan.results : [];
  if (scan?.type === 'docker') return normalizeDockerResults(scan);
  return [];
}

async function waitForReport(scanId, onStatus, onRetry) {
  let retryDelay = 2000;
  for (;;) {
    try {
      const report = await getScan(scanId);
      onStatus(report);
      retryDelay = 2000;
      if (report?.status === 'completed' || report?.status === 'failed') return report;
      await wait(2000);
    } catch (error) {
      // A brief 502/network interruption from the hosting gateway should not
      // abandon a scan that is still running on the API.
      if (error.status && ![502, 503, 504].includes(error.status)) throw error;
      onRetry?.(error);
      await wait(retryDelay);
      retryDelay = Math.min(retryDelay * 2, 15000);
    }
  }
}

export default function App() {
  const [hasRun, setHasRun] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedFinding, setSelectedFinding] = useState(null);
  const [accountId, setAccountId] = useState('');
  const [image, setImage] = useState('');
  const [scanAws, setScanAws] = useState(true);
  const [scanDocker, setScanDocker] = useState(false);
  const [tool, setTool] = useState('trivy');
  const [scanFindings, setScanFindings] = useState(mockFindings);
  const [scanStates, setScanStates] = useState([]);
  const [saveState, setSaveState] = useState({ status: 'idle', message: '' });

  const counts = useMemo(() => ({
    all: scanFindings.length,
    ...Object.fromEntries(['critical', 'high', 'medium', 'low', 'informational'].map((severity) => [severity, scanFindings.filter((item) => item.severity === severity).length])),
  }), [scanFindings]);

  const visibleFindings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return scanFindings.filter((finding) => {
      const matchesSeverity = filter === 'all' || finding.severity === filter;
      const searchable = [finding.title, finding.service, finding.resourceId, finding.region, finding.resourceType].join(' ').toLowerCase();
      return matchesSeverity && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [filter, query, scanFindings]);

  async function runScan() {
    if (isScanning || (!scanAws && !scanDocker)) return;
    setIsScanning(true);
    setHasRun(false);
    setScanFindings([]);
    setScanStates([]);
    setSaveState({ status: 'saving', message: 'Submitting scan request…' });
    setFilter('all'); setQuery(''); setSelectedFinding(null);
    const awsScanId = crypto.randomUUID();
    const payload = {};
    if (scanAws) payload.aws = { accountId, scanId: awsScanId, findings: mockFindings };
    if (scanDocker) payload.docker = { image: image.trim(), tool };
    try {
      const response = await createScan(payload);
      const ids = [];
      if (response?.data?.aws) ids.push({ id: awsScanId, type: 'aws', label: 'AWS demo scan' });
      if (response?.data?.docker) ids.push({ id: String(response.data.docker._id || response.data.docker.id), type: 'docker', label: `Docker image scan · ${image.trim()}` });
      setScanStates(ids.map((item) => ({ ...item, status: response?.data?.[item.type]?.status || 'pending' })));
      const reports = await Promise.all(ids.map(async (item) => ({ ...item, report: await waitForReport(item.id, (report) => setScanStates((current) => current.map((state) => state.id === item.id ? { ...state, status: report?.status || 'pending' } : state)), () => setScanStates((current) => current.map((state) => state.id === item.id ? { ...state, status: 'reconnecting' } : state))) })));
      const failed = reports.filter(({ report }) => report?.status === 'failed');
      const completed = reports.filter(({ report }) => report?.status === 'completed');
      setScanFindings(completed.flatMap(({ report }) => toFindings(report)));
      setScanStates(reports.map(({ id, type, label, report }) => ({ id, type, label, status: report?.status || 'failed', error: report?.summary?.error })));
      setSaveState(failed.length ? { status: 'error', message: `${failed.length} scan${failed.length > 1 ? 's' : ''} failed. ${failed.map((item) => item.report?.summary?.error).filter(Boolean).join(' ')}` } : { status: 'success', message: 'Final scan report is ready.' });
      setHasRun(true);
      document.getElementById('findings')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      setSaveState({ status: 'error', message: error.message || 'Could not start the scan.' });
      setHasRun(true);
    } finally {
      setIsScanning(false);
    }
  }

  function focusAccountInput() {
    document.getElementById(scanAws ? 'aws-account-id' : 'docker-image')?.focus();
    document.querySelector('.account-input-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <div className="app-shell">
      <AppHeader />
      <main id="main" className="page-content">
        <ScanIntro onRun={focusAccountInput} isScanning={isScanning} hasRun={hasRun} />
        <AccountInput accountId={accountId} onAccountIdChange={setAccountId} image={image} onImageChange={setImage} scanAws={scanAws} onScanAwsChange={setScanAws} scanDocker={scanDocker} onScanDockerChange={setScanDocker} tool={tool} onToolChange={setTool} onSubmit={runScan} isScanning={isScanning} />
        <div className="environment-strip"><div className="environment-main"><span className="environment-icon"><Cloud size={17} /></span><div><span className="environment-label">AVAILABLE SCANS</span><strong>{scanAws && scanDocker ? 'AWS demo + Docker image' : scanAws ? 'Demo AWS Account' : scanDocker ? 'Docker image' : 'Select scan types above'}</strong></div><span className="account-id">{scanAws ? accountId || 'AWS mock data' : scanDocker ? image || 'Image not set' : ''}</span></div><div className="environment-meta"><span className="region-indicator" /> AWS mock data <span className="meta-divider" /> <ShieldCheck size={15} /> Docker live scan</div></div>

        <div className="results-area" aria-live="polite" aria-busy={isScanning}>
          {isScanning && <section className="pending-card" role="status"><span className="spinner dark-spinner" /><div><h2>Scan in progress</h2><p>Waiting for final reports from the scan service…</p></div></section>}
          {scanStates.length > 0 && <section className="scan-status-list" aria-label="Scan status">{scanStates.map((scan) => <div className="scan-status-item" key={scan.id}><span className={scan.status === 'completed' ? 'status-check' : scan.status === 'failed' ? 'status-failed' : 'spinner dark-spinner'}>{scan.status === 'completed' ? '✓' : scan.status === 'failed' ? '!' : ''}</span><strong>{scan.label}</strong><span className={`scan-status-text ${scan.status}`}>{scan.status === 'pending' || scan.status === 'running' ? `${scan.status}…` : scan.status}</span>{scan.error && <p>{scan.error}</p>}</div>)}</section>}
          {!hasRun && !isScanning ? <section className="ready-card"><div className="ready-icon"><CheckCircle2 size={19} /></div><div><h2>Ready when you are</h2><p>Choose an AWS demo scan, a live Docker image scan, or run both together.</p></div><span className="ready-label">SELECT SCAN TYPE ABOVE</span></section> : hasRun && <>
            <ScanSummary findings={scanFindings} />
            <section className="findings-section" id="findings" aria-labelledby="findings-title">
              <div className="section-heading findings-heading"><div><div className="findings-title-row"><h2 id="findings-title">Final report</h2><span className="result-badge">{visibleFindings.length}</span></div><p>Findings returned by the selected scans.</p></div><div className="findings-actions"><span className="sample-label"><span className="sample-sparkle">✳</span> {scanDocker ? 'SCAN RESULTS' : 'AWS SAMPLE RESULTS'}</span><button className="quiet-button" type="button" title="Export is not available" disabled><Download size={15} /> Export</button></div></div>
              <div className="findings-card"><FindingsToolbar filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} counts={counts} />{saveState.message && <div className={`save-message ${saveState.status}`} role="status">{saveState.message}</div>}<FindingsList findings={visibleFindings} onSelect={setSelectedFinding} /></div>
            </section>
          </>}
        </div>
        <footer className="page-footer"><span><ShieldCheck size={15} /> CloudGuard Security</span><span>AWS sample data · Docker image scanning</span><a href="#main"><Bell size={14} /> Security center</a></footer>
      </main>
      <div className="sr-only" role="status" aria-live="polite">{isScanning ? 'Scan in progress.' : hasRun ? 'Scan complete. Final report is displayed.' : ''}</div>
      {selectedFinding && <FindingDetails finding={selectedFinding} onClose={() => setSelectedFinding(null)} />}
    </div>
  );
}
