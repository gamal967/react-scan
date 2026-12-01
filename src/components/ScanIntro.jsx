import { ArrowUpRight, Play, ShieldCheck } from '@phosphor-icons/react';

export default function ScanIntro({ onRun, isScanning, hasRun }) {
  return (
    <section className="intro-card" aria-labelledby="page-title">
      <div className="intro-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> CLOUD SECURITY COMMAND CENTER</div>
        <h1 id="page-title">See cloud risk<br className="desktop-break" /> from every angle.</h1>
        <p>Inspect AWS and EKS demo findings, scan images, repositories, and public domain TLS, then bring every result into one clear report.</p>
        <div className="intro-actions">
          <button className="primary-button" onClick={onRun} disabled={isScanning}>
            {isScanning ? <span className="spinner" aria-hidden="true" /> : <Play size={16} fill="currentColor" />}
            {isScanning ? 'Scanning…' : hasRun ? 'Configure another scan' : 'Configure a scan'}
          </button>
          <span className="scan-time"><span className="status-dot" /> AWS · EKS · containers · repositories · domains</span>
        </div>
      </div>
      <div className="intro-art" aria-hidden="true">
        <div className="scene-grid" />
        <div className="cube-shadow" />
        <div className="cluster-cube">
          <div className="cube-face cube-front"><ShieldCheck size={38} weight="duotone" /><strong>CloudGuard</strong><span>SECURITY POSTURE</span></div>
          <div className="cube-face cube-back"><span className="cube-node" /><span className="cube-node" /><span className="cube-node" /></div>
          <div className="cube-face cube-right"><span className="cube-face-label">EKS</span><span className="cube-bars"><i /><i /><i /></span></div>
          <div className="cube-face cube-left"><span className="cube-face-label">AWS</span><span className="cube-bars"><i /><i /><i /></span></div>
          <div className="cube-face cube-top"><span className="cube-top-mark"><ShieldCheck size={24} /></span></div>
          <div className="cube-face cube-bottom" />
        </div>
        <div className="art-tag tag-top"><span className="tiny-dot" /> DEMO POSTURE</div>
        <div className="art-tag tag-bottom"><ArrowUpRight size={14} /> ONE REPORT · ALL FINDINGS</div>
      </div>
    </section>
  );
}
