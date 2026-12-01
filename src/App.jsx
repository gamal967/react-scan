import { useMemo, useState } from 'react';
import { BellSimple as Bell, CheckCircle, Cloud, DownloadSimple as Download, ShieldCheck } from '@phosphor-icons/react';
import AppHeader from './components/AppHeader.jsx';
import ScanIntro from './components/ScanIntro.jsx';
import AccountInput from './components/AccountInput.jsx';
import ScanSummary from './components/ScanSummary.jsx';
import FindingsToolbar from './components/FindingsToolbar.jsx';
import FindingsList from './components/FindingsList.jsx';
import FindingDetails from './components/FindingDetails.jsx';
import { mockFindings } from './data/mockFindings.js';
import { mockEksFindings } from './data/mockEksFindings.js';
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

function normalizeRepositoryResults(scan) {
  const rows = [];
  const scannedAt = new Date(scan?.summary?.completedAt || scan?.createdAt || Date.now()).toISOString().slice(0, 10);
  const add = (finding, kind, target) => {
    const severity = String(finding?.Severity || finding?.severity || 'informational').toLowerCase();
    const normalizedSeverity = ['critical', 'high', 'medium', 'low'].includes(severity) ? severity : 'informational';
    const id = finding?.VulnerabilityID || finding?.ID || finding?.RuleID || finding?.id || `${kind}-${rows.length + 1}`;
    const packageName = finding?.PkgName || finding?.PrimaryURL || '';
    const title = kind === 'Vulnerability'
      ? `${id}: ${packageName || finding?.Title || 'Dependency vulnerability'}`
      : finding?.Title || finding?.Message || `${kind} finding: ${id}`;
    const fix = finding?.FixedVersion ? `Upgrade to ${finding.FixedVersion} or later.` : finding?.Resolution;
    rows.push({
      id: `repository-${kind}-${id}-${rows.length}`,
      title,
      severity: normalizedSeverity,
      service: `Trivy · ${kind}`,
      resourceType: kind === 'Vulnerability' ? 'Repository dependency' : kind === 'Misconfiguration' ? 'Repository configuration' : 'Repository secret',
      resourceId: target || scan?.repoUrl || 'Git repository',
      region: 'Repository',
      status: 'active',
      summary: finding?.Description || finding?.Message || finding?.Match || `${kind} detected by Trivy${packageName ? ` in ${packageName}` : ''}.`,
      recommendation: fix || (kind === 'Secret' ? 'Revoke or rotate the exposed credential, then remove it from the repository history.' : 'Review the finding and apply the recommended fix.'),
      firstSeen: scannedAt,
      ruleId: id,
    });
  };

  for (const result of scan?.results?.Results || []) {
    const target = result.Target || scan?.repoUrl;
    for (const finding of result.Vulnerabilities || []) add(finding, 'Vulnerability', target);
    for (const finding of result.Misconfigurations || []) add(finding, 'Misconfiguration', target);
    for (const finding of result.Secrets || []) add(finding, 'Secret', target);
  }
  return rows;
}

function normalizeUrlResults(scan) {
  const rows = [];
  const scannedAt = new Date(scan?.summary?.completedAt || scan?.createdAt || Date.now()).toISOString().slice(0, 10);
  const results = Array.isArray(scan?.results) ? scan.results : Array.isArray(scan?.results?.scanResult) ? scan.results.scanResult : [];

  for (const result of results) {
    if (!result || typeof result !== 'object') continue;
    const rawSeverity = String(result.severity || result.Severity || '').toLowerCase();
    const severity = ['critical', 'high', 'medium', 'low'].includes(rawSeverity) ? rawSeverity : 'informational';
    const id = result.id || result.ID || result.ip || `tls-check-${rows.length + 1}`;
    const title = result.finding || result.title || result.check || result.id || 'TLS security check';
    rows.push({
      id: `url-${id}-${rows.length}`,
      title: String(title),
      severity,
      service: 'testssl',
      resourceType: 'URL domain',
      resourceId: scan?.summary?.host || scan?.url || 'URL domain',
      region: 'Domain scan',
      status: 'active',
      summary: [result.ip, result.port && `Port ${result.port}`, result.protocol, result.cve].filter(Boolean).join(' · ') || String(title),
      recommendation: severity === 'informational'
        ? 'No immediate action is indicated by this check. Review the full TLS report for context.'
        : `Review the ${severity} TLS finding and update the server configuration or certificate as recommended by testssl.`,
      firstSeen: scannedAt,
      ruleId: String(id),
    });
  }
  return rows;
}

function toFindings(scan) {
  if (scan?.type === 'aws' || scan?.type === 'eks') return Array.isArray(scan.results) ? scan.results : [];
  if (scan?.type === 'docker') return normalizeDockerResults(scan);
  if (scan?.type === 'repository') return normalizeRepositoryResults(scan);
  if (scan?.type === 'url') return normalizeUrlResults(scan);
  return [];
}

async function waitForReport(jobId, onStatus, onRetry) {
  let retryDelay = 2000;
  for (;;) {
    try {
      const report = await getScan(jobId);
      onStatus(report);
      retryDelay = 2000;
      if (['completed', 'failed', 'partially_failed'].includes(report?.status)) return report;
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
  const [clusterArn, setClusterArn] = useState('');
  const [image, setImage] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [domainUrl, setDomainUrl] = useState('');
  const [scanAws, setScanAws] = useState(true);
  const [scanEks, setScanEks] = useState(false);
  const [scanDocker, setScanDocker] = useState(false);
  const [scanRepository, setScanRepository] = useState(false);
  const [scanUrl, setScanUrl] = useState(false);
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
    if (isScanning || (!scanAws && !scanEks && !scanDocker && !scanRepository && !scanUrl)) return;
    setIsScanning(true);
    setHasRun(false);
    setScanFindings([]);
    setScanStates([]);
    setSaveState({ status: 'saving', message: 'Submitting scan request…' });
    setFilter('all'); setQuery(''); setSelectedFinding(null);
    const awsScanId = crypto.randomUUID();
    const eksScanId = crypto.randomUUID();
    const payload = {};
    if (scanAws) payload.aws = { accountId, scanId: awsScanId, findings: mockFindings };
    if (scanEks) payload.eks = {
      clusterArn: clusterArn.trim(),
      scanId: eksScanId,
      findings: mockEksFindings.map((finding) => ({
        ...finding,
        resourceId: clusterArn.trim(),
        region: clusterArn.trim().split(':')[3],
      })),
    };
    if (scanDocker) payload.docker = { image: image.trim(), tool };
    if (scanRepository) payload.repository = { repoUrl: repositoryUrl.trim() };
    if (scanUrl) payload.url = domainUrl.trim();
    try {
      const response = await createScan(payload);
      const jobId = response?.data?.jobId;
      if (!jobId) throw new Error('The scan service did not return a job ID.');

      const submittedScans = [
        response.data.aws && { _id: awsScanId, type: 'aws', status: response.data.aws.status || 'pending' },
        response.data.eks && { ...response.data.eks, _id: eksScanId, type: 'eks' },
        response.data.docker && { ...response.data.docker, type: 'docker' },
        response.data.repository && { ...response.data.repository, type: 'repository' },
        response.data.url && { ...response.data.url, type: 'url' },
      ].filter(Boolean);
      const getScanLabel = (scan) => scan.type === 'aws'
        ? 'AWS demo scan'
        : scan.type === 'eks'
          ? `EKS demo scan · ${scan.clusterArn || clusterArn.trim()}`
        : scan.type === 'docker'
          ? `Docker image scan · ${scan.image || image.trim()}`
          : scan.type === 'repository'
            ? `Git repository scan · ${scan.repoUrl || repositoryUrl.trim()}`
            : `URL domain scan · ${scan.url || domainUrl.trim()}`;
      const mapScanStates = (scans, fallbackStatus = 'pending') => scans.map((scan, index) => ({
        id: String(scan._id || scan.id || `${scan.type}-${index}`),
        type: scan.type,
        label: getScanLabel(scan),
        status: scan.status || fallbackStatus,
        error: scan.summary?.error,
      }));

      setScanStates(mapScanStates(submittedScans));
      const report = await waitForReport(jobId, (jobReport) => {
        if (Array.isArray(jobReport?.scans)) {
          setScanStates(mapScanStates(jobReport.scans, jobReport.status || 'pending'));
        }
      }, () => {
        setScanStates((current) => current.map((scan) => ({ ...scan, status: 'reconnecting' })));
      });

      const scans = Array.isArray(report?.scans) ? report.scans : [];
      const failed = scans.filter((scan) => scan.status === 'failed');
      const completed = scans.filter((scan) => scan.status === 'completed');
      setScanFindings(completed.flatMap((scan) => toFindings(scan)));
      setScanStates(mapScanStates(scans, report?.status || 'failed'));
      const errors = failed.map((scan) => scan.summary?.error).filter(Boolean).join(' ');
      setSaveState(failed.length
        ? { status: 'error', message: `${failed.length} of ${scans.length} scan${scans.length === 1 ? '' : 's'} failed.${errors ? ` ${errors}` : ''}` }
        : { status: 'success', message: 'Final scan report is ready.' });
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
    document.getElementById(scanAws ? 'aws-account-id' : scanEks ? 'eks-cluster-arn' : scanDocker ? 'docker-image' : scanRepository ? 'repository-url' : 'domain-url')?.focus();
    document.querySelector('.account-input-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <AppHeader />
      <main id="main" className="page-content">
        <ScanIntro onRun={focusAccountInput} isScanning={isScanning} hasRun={hasRun} />
        <AccountInput accountId={accountId} onAccountIdChange={setAccountId} clusterArn={clusterArn} onClusterArnChange={setClusterArn} image={image} onImageChange={setImage} repositoryUrl={repositoryUrl} onRepositoryUrlChange={setRepositoryUrl} domainUrl={domainUrl} onDomainUrlChange={setDomainUrl} scanAws={scanAws} onScanAwsChange={setScanAws} scanEks={scanEks} onScanEksChange={setScanEks} scanDocker={scanDocker} onScanDockerChange={setScanDocker} scanRepository={scanRepository} onScanRepositoryChange={setScanRepository} scanUrl={scanUrl} onScanUrlChange={setScanUrl} tool={tool} onToolChange={setTool} onSubmit={runScan} isScanning={isScanning} />
        <div className="environment-strip"><div className="environment-main"><span className="environment-icon"><Cloud size={17} /></span><div><span className="environment-label">AVAILABLE SCANS</span><strong>{[scanAws && 'AWS demo', scanEks && 'EKS demo', scanDocker && 'Docker image', scanRepository && 'Git repository', scanUrl && 'URL domain'].filter(Boolean).join(' + ') || 'Select scan types above'}</strong></div><span className="account-id">{scanEks ? clusterArn || 'EKS demo data' : scanAws ? accountId || 'AWS mock data' : scanDocker ? image || 'Image not set' : scanRepository ? repositoryUrl || 'Repository not set' : scanUrl ? domainUrl || 'Domain not set' : ''}</span></div><div className="environment-meta">{(scanAws || scanEks) && <><span className="region-indicator" /> {scanAws && scanEks ? 'AWS + EKS sample data' : scanEks ? 'EKS mock data' : 'AWS mock data'}</>}{(scanAws || scanEks) && (scanDocker || scanRepository || scanUrl) && <span className="meta-divider" />}{(scanDocker || scanRepository) && <><ShieldCheck size={15} /> Trivy {scanDocker && scanRepository ? 'Docker + repository' : scanDocker ? 'Docker image' : 'repository'} scan</>}{scanUrl && <><ShieldCheck size={15} /> testssl domain scan</>}{!scanAws && !scanEks && !scanDocker && !scanRepository && !scanUrl && 'No scan selected'}</div></div>

        <div className="results-area" aria-live="polite" aria-busy={isScanning}>
          {isScanning && <section className="pending-card" role="status"><span className="scan-skeleton" aria-hidden="true"><i /><i /><i /></span><div><h2>Scan in progress</h2><p>Waiting for final reports from the scan service…</p></div></section>}
          {scanStates.length > 0 && <section className="scan-status-list" aria-label="Scan status">{scanStates.map((scan) => <div className="scan-status-item" key={scan.id}><span className={scan.status === 'completed' ? 'status-check' : scan.status === 'failed' ? 'status-failed' : 'spinner dark-spinner'}>{scan.status === 'completed' ? '✓' : scan.status === 'failed' ? '!' : ''}</span><strong>{scan.label}</strong><span className={`scan-status-text ${scan.status}`}>{scan.status === 'pending' || scan.status === 'running' ? `${scan.status}…` : scan.status}</span>{scan.error && <p>{scan.error}</p>}</div>)}</section>}
          {!hasRun && !isScanning ? <section className="ready-card"><div className="ready-icon"><CheckCircle size={19} /></div><div><h2>Ready when you are</h2><p>Choose an AWS or EKS demo scan, a live Docker image scan, a Git repository scan, a public domain TLS scan, or combine them.</p></div><span className="ready-label">SELECT SCAN TYPE ABOVE</span></section> : hasRun && <>
            <ScanSummary findings={scanFindings} />
            <section className="findings-section" id="findings" aria-labelledby="findings-title">
              <div className="section-heading findings-heading"><div><div className="findings-title-row"><h2 id="findings-title">Final report</h2><span className="result-badge">{visibleFindings.length}</span></div><p>Findings returned by the selected scans.</p></div><div className="findings-actions"><span className="sample-label"><span className="sample-sparkle">✳</span> {scanUrl ? 'URL DOMAIN SCAN RESULTS' : ((scanAws || scanEks) && (scanDocker || scanRepository)) || (scanAws && scanEks) ? 'COMBINED SCAN RESULTS' : scanRepository ? 'TRIVY REPOSITORY RESULTS' : scanDocker ? 'TRIVY IMAGE RESULTS' : scanEks ? 'EKS SAMPLE RESULTS' : 'AWS SAMPLE RESULTS'}</span><button className="quiet-button" type="button" title="Export is not available" disabled><Download size={15} /> Export</button></div></div>
              <div className="findings-card"><FindingsToolbar filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} counts={counts} />{saveState.message && <div className={`save-message ${saveState.status}`} role="status">{saveState.message}</div>}<FindingsList findings={visibleFindings} onSelect={setSelectedFinding} /></div>
            </section>
          </>}
        </div>
        <footer className="page-footer"><span><ShieldCheck size={15} /> CloudGuard Security</span><span>AWS and EKS sample data · Docker, repository, and domain scanning</span><a href="#main"><Bell size={14} /> Security center</a></footer>
      </main>
      <div className="sr-only" role="status" aria-live="polite">{isScanning ? 'Scan in progress.' : hasRun ? 'Scan complete. Final report is displayed.' : ''}</div>
      {selectedFinding && <FindingDetails finding={selectedFinding} onClose={() => setSelectedFinding(null)} />}
    </div>
  );
}
