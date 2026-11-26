import { useState } from 'react';
import { AlertCircle, Box, Cloud, LockKeyhole } from 'lucide-react';

export default function AccountInput({ accountId, onAccountIdChange, image, onImageChange, scanAws, onScanAwsChange, scanDocker, onScanDockerChange, tool, onToolChange, onSubmit, isScanning }) {
  const [touched, setTouched] = useState(false);
  const validAccount = /^\d{12}$/.test(accountId);
  const validImage = image.trim().length > 0;
  const invalid = touched && scanAws && accountId.length > 0 && !validAccount;
  const canSubmit = (scanAws || scanDocker) && (!scanAws || validAccount) && (!scanDocker || validImage);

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
      </div>
      {scanAws && <div className="scan-config-row"><div className="scan-config-field"><label className="account-field-label" htmlFor="aws-account-id">AWS Account ID</label><input id="aws-account-id" inputMode="numeric" autoComplete="off" maxLength={12} placeholder="e.g. 123456789012" value={accountId} disabled={isScanning} onChange={(event) => onAccountIdChange(event.target.value.replace(/\D/g, '').slice(0, 12))} onBlur={() => setTouched(true)} aria-invalid={invalid} /></div></div>}
      {scanDocker && <div className="scan-config-row docker-config"><div className="scan-config-field"><label className="account-field-label" htmlFor="docker-image">Docker image URL</label><input id="docker-image" autoComplete="off" placeholder="e.g. nginx:latest or ghcr.io/org/app:tag" value={image} disabled={isScanning} onChange={(event) => onImageChange(event.target.value)} /></div><div className="scan-config-field tool-field"><label className="account-field-label" htmlFor="docker-tool">Scanner</label><select id="docker-tool" value={tool} disabled={isScanning} onChange={(event) => onToolChange(event.target.value)}><option value="trivy">Trivy</option><option value="grype">Grype</option></select></div></div>}
      <div className="account-input-footer"><p className="account-help"><LockKeyhole size={13} /> AWS uses sample data. Docker scans the selected image.</p><div className="form-submit-area"><span className={invalid ? 'account-status error' : 'account-status'} aria-live="polite">{invalid ? <><AlertCircle size={13} /> AWS ID must contain 12 digits</> : !scanAws && !scanDocker ? 'Choose at least one scan' : ''}</span><button type="submit" className="account-submit" disabled={isScanning || !canSubmit}>{isScanning ? <><span className="spinner dark-spinner" aria-hidden="true" /> Scanning…</> : 'Start scan'}</button></div></div>
    </form>
  );
}
