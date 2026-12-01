import { useState } from 'react';
import { WarningCircle as AlertCircle, Cube as Box, Cloud, GitBranch, StackSimple as Layers3, LockKey as LockKeyhole, Globe } from '@phosphor-icons/react';

export default function AccountInput({ accountId, onAccountIdChange, clusterArn, onClusterArnChange, image, onImageChange, repositoryUrl, onRepositoryUrlChange, domainUrl, onDomainUrlChange, scanAws, onScanAwsChange, scanEks, onScanEksChange, scanDocker, onScanDockerChange, scanRepository, onScanRepositoryChange, scanUrl, onScanUrlChange, tool, onToolChange, onSubmit, isScanning }) {
  const [touched, setTouched] = useState(false);
  const validAccount = /^\d{12}$/.test(accountId);
  const validClusterArn = /^arn:[a-z0-9-]+:eks:[a-z0-9-]+:\d{12}:cluster\/[A-Za-z0-9][A-Za-z0-9-]{0,99}$/.test(clusterArn.trim());
  const validImage = image.trim().length > 0;
  const validRepository = (() => {
    try {
      const url = new URL(repositoryUrl.trim());
      return url.protocol === 'https:' && Boolean(url.hostname) && url.pathname.split('/').filter(Boolean).length >= 2 && !url.search && !url.hash;
    } catch { return false; }
  })();
  const invalid = touched && scanAws && accountId.length > 0 && !validAccount;
  const invalidClusterArn = touched && scanEks && clusterArn.length > 0 && !validClusterArn;
  const invalidRepository = touched && scanRepository && repositoryUrl.length > 0 && !validRepository;
  const validDomainUrl = (() => {
    try {
      const url = new URL(domainUrl.trim());
      return url.protocol === 'https:' && Boolean(url.hostname.includes('.')) && !url.username && !url.password && (!url.port || url.port === '443') && (url.pathname === '/' || url.pathname === '') && !url.search && !url.hash;
    } catch { return false; }
  })();
  const invalidDomainUrl = touched && scanUrl && domainUrl.length > 0 && !validDomainUrl;
  const canSubmit = (scanAws || scanEks || scanDocker || scanRepository || scanUrl) && (!scanAws || validAccount) && (!scanEks || validClusterArn) && (!scanDocker || validImage) && (!scanRepository || validRepository) && (!scanUrl || validDomainUrl);

  function handleSubmit(event) {
    event.preventDefault();
    setTouched(true);
    if (canSubmit && !isScanning) onSubmit();
  }

  return (
    <form className="account-input-card" onSubmit={handleSubmit} aria-label="Choose security scans">
      <div className="account-input-heading"><span className="environment-icon"><Cloud size={17} /></span><div><span className="environment-label">SCAN CONFIGURATION</span><strong>Choose what you want to scan</strong></div></div>
      <div className="scan-options">
        <label className={`scan-option ${scanAws ? 'selected' : ''}`}><input type="checkbox" checked={scanAws} disabled={isScanning} onChange={(event) => onScanAwsChange(event.target.checked)} /><Cloud size={16} /><span><strong>AWS environment</strong><small>Demo scan with sample findings</small></span></label>
        <label className={`scan-option ${scanEks ? 'selected' : ''}`}><input type="checkbox" checked={scanEks} disabled={isScanning} onChange={(event) => onScanEksChange(event.target.checked)} /><Layers3 size={16} /><span><strong>EKS cluster</strong><small>Demo scan with sample findings</small></span></label>
        <label className={`scan-option ${scanDocker ? 'selected' : ''}`}><input type="checkbox" checked={scanDocker} disabled={isScanning} onChange={(event) => onScanDockerChange(event.target.checked)} /><Box size={16} /><span><strong>Docker image</strong><small>Live vulnerability scan</small></span></label>
        <label className={`scan-option ${scanRepository ? 'selected' : ''}`}><input type="checkbox" checked={scanRepository} disabled={isScanning} onChange={(event) => onScanRepositoryChange(event.target.checked)} /><GitBranch size={16} /><span><strong>Git repository</strong><small>Trivy source code scan</small></span></label>
        <label className={`scan-option ${scanUrl ? 'selected' : ''}`}><input type="checkbox" checked={scanUrl} disabled={isScanning} onChange={(event) => onScanUrlChange(event.target.checked)} /><Globe size={16} /><span><strong>URL domain</strong><small>Live TLS and certificate scan</small></span></label>
      </div>
      {scanAws && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="aws-account-id">AWS Account ID</label><input id="aws-account-id" inputMode="numeric" autoComplete="off" maxLength={12} placeholder="e.g. 123456789012" value={accountId} disabled={isScanning} onChange={(event) => onAccountIdChange(event.target.value.replace(/\D/g, '').slice(0, 12))} onBlur={() => setTouched(true)} aria-invalid={invalid} /></div></div>}
      {scanEks && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="eks-cluster-arn">EKS cluster ARN</label><input id="eks-cluster-arn" autoComplete="off" placeholder="arn:aws:eks:eu-west-1:123456789012:cluster/demo-cluster" value={clusterArn} disabled={isScanning} onChange={(event) => onClusterArnChange(event.target.value)} onBlur={() => setTouched(true)} aria-invalid={invalidClusterArn} /><small className="field-hint">The report uses sample findings associated with this cluster.</small></div></div>}
      {scanDocker && <div className="scan-config-row docker-config"><div className="scan-config-field"><label className="account-field-label" htmlFor="docker-image">Docker image URL</label><input id="docker-image" autoComplete="off" placeholder="e.g. nginx:latest or ghcr.io/org/app:tag" value={image} disabled={isScanning} onChange={(event) => onImageChange(event.target.value)} /></div><div className="scan-config-field tool-field"><label className="account-field-label" htmlFor="docker-tool">Scanner</label><select id="docker-tool" value={tool} disabled={isScanning} onChange={(event) => onToolChange(event.target.value)}><option value="trivy">Trivy</option><option value="grype">Grype</option></select></div></div>}
      {scanRepository && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="repository-url">Public Git repository URL</label><input id="repository-url" type="url" autoComplete="url" placeholder="https://github.com/owner/repository" value={repositoryUrl} disabled={isScanning} onChange={(event) => onRepositoryUrlChange(event.target.value)} onBlur={() => setTouched(true)} aria-invalid={invalidRepository} /><small className="field-hint">Trivy checks dependencies for vulnerabilities, repository files for misconfigurations, and committed secrets. Public HTTPS repositories only.</small></div></div>}
      {scanUrl && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="domain-url">Public HTTPS domain</label><input id="domain-url" type="url" autoComplete="url" placeholder="https://example.com" value={domainUrl} disabled={isScanning} onChange={(event) => onDomainUrlChange(event.target.value)} onBlur={() => setTouched(true)} aria-invalid={invalidDomainUrl} /><small className="field-hint">Scans the domain’s TLS configuration and certificate. Enter only the domain root (no path or query); public HTTPS domains only.</small></div></div>}
      <div className="account-input-footer"><p className="account-help"><LockKeyhole size={13} /> AWS and EKS use sample data. Trivy scans images and repositories; testssl checks public domain TLS.</p><div className="form-submit-area"><span className={invalid || invalidClusterArn || invalidRepository || invalidDomainUrl ? 'account-status error' : 'account-status'} aria-live="polite">{invalid ? <><AlertCircle size={13} /> AWS ID must contain 12 digits</> : invalidClusterArn ? <><AlertCircle size={13} /> Enter a valid EKS cluster ARN</> : invalidRepository ? <><AlertCircle size={13} /> Enter a valid public HTTPS Git repository URL</> : invalidDomainUrl ? <><AlertCircle size={13} /> Enter a public HTTPS domain root</> : !scanAws && !scanEks && !scanDocker && !scanRepository && !scanUrl ? 'Choose at least one scan' : ''}</span><button type="submit" className="account-submit" disabled={isScanning || !canSubmit}>{isScanning ? <><span className="spinner dark-spinner" aria-hidden="true" /> Scanning…</> : 'Start scan'}</button></div></div>
    </form>
  );
}
