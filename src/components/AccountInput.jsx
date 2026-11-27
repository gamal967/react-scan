import { useState } from 'react';
import { AlertCircle, Box, Cloud, GitBranch, LockKeyhole } from 'lucide-react';

export default function AccountInput({ accountId, onAccountIdChange, image, onImageChange, repositoryUrl, onRepositoryUrlChange, scanAws, onScanAwsChange, scanDocker, onScanDockerChange, scanRepository, onScanRepositoryChange, tool, onToolChange, onSubmit, isScanning }) {
  const [touched, setTouched] = useState(false);
  const validAccount = /^\d{12}$/.test(accountId);
  const validImage = image.trim().length > 0;
  const validRepository = (() => {
    try {
      const url = new URL(repositoryUrl.trim());
      return url.protocol === 'https:' && Boolean(url.hostname) && url.pathname.split('/').filter(Boolean).length >= 2 && !url.search && !url.hash;
    } catch { return false; }
  })();
  const invalid = touched && scanAws && accountId.length > 0 && !validAccount;
  const invalidRepository = touched && scanRepository && repositoryUrl.length > 0 && !validRepository;
  const canSubmit = (scanAws || scanDocker || scanRepository) && (!scanAws || validAccount) && (!scanDocker || validImage) && (!scanRepository || validRepository);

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
        <label className={`scan-option ${scanDocker ? 'selected' : ''}`}><input type="checkbox" checked={scanDocker} disabled={isScanning} onChange={(event) => onScanDockerChange(event.target.checked)} /><Box size={16} /><span><strong>Docker image</strong><small>Live vulnerability scan</small></span></label>
        <label className={`scan-option ${scanRepository ? 'selected' : ''}`}><input type="checkbox" checked={scanRepository} disabled={isScanning} onChange={(event) => onScanRepositoryChange(event.target.checked)} /><GitBranch size={16} /><span><strong>Git repository</strong><small>Trivy source code scan</small></span></label>
      </div>
      {scanAws && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="aws-account-id">AWS Account ID</label><input id="aws-account-id" inputMode="numeric" autoComplete="off" maxLength={12} placeholder="e.g. 123456789012" value={accountId} disabled={isScanning} onChange={(event) => onAccountIdChange(event.target.value.replace(/\D/g, '').slice(0, 12))} onBlur={() => setTouched(true)} aria-invalid={invalid} /></div></div>}
      {scanDocker && <div className="scan-config-row docker-config"><div className="scan-config-field"><label className="account-field-label" htmlFor="docker-image">Docker image URL</label><input id="docker-image" autoComplete="off" placeholder="e.g. nginx:latest or ghcr.io/org/app:tag" value={image} disabled={isScanning} onChange={(event) => onImageChange(event.target.value)} /></div><div className="scan-config-field tool-field"><label className="account-field-label" htmlFor="docker-tool">Scanner</label><select id="docker-tool" value={tool} disabled={isScanning} onChange={(event) => onToolChange(event.target.value)}><option value="trivy">Trivy</option><option value="grype">Grype</option></select></div></div>}
      {scanRepository && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="repository-url">Public Git repository URL</label><input id="repository-url" type="url" autoComplete="url" placeholder="https://github.com/owner/repository" value={repositoryUrl} disabled={isScanning} onChange={(event) => onRepositoryUrlChange(event.target.value)} onBlur={() => setTouched(true)} aria-invalid={invalidRepository} /><small className="field-hint">Trivy checks dependencies for vulnerabilities, repository files for misconfigurations, and committed secrets. Public HTTPS repositories only.</small></div></div>}
      <div className="account-input-footer"><p className="account-help"><LockKeyhole size={13} /> AWS uses sample data. Trivy scans selected images and Git repositories.</p><div className="form-submit-area"><span className={invalid || invalidRepository ? 'account-status error' : 'account-status'} aria-live="polite">{invalid ? <><AlertCircle size={13} /> AWS ID must contain 12 digits</> : invalidRepository ? <><AlertCircle size={13} /> Enter a valid public HTTPS Git repository URL</> : !scanAws && !scanDocker && !scanRepository ? 'Choose at least one scan' : ''}</span><button type="submit" className="account-submit" disabled={isScanning || !canSubmit}>{isScanning ? <><span className="spinner dark-spinner" aria-hidden="true" /> Scanning…</> : 'Start scan'}</button></div></div>
    </form>
  );
}
