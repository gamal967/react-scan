import { ArrowUpRight, Play, ShieldCheck } from 'lucide-react';

export default function ScanIntro({ onRun, isScanning, hasRun }) {
  return (
    <section className="intro-card" aria-labelledby="page-title">
      <div className="intro-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> CLOUD SECURITY OVERVIEW</div>
        <h1 id="page-title">Know what’s happening<br className="desktop-break" /> in your cloud.</h1>
        <p>Scan AWS demo data, Docker images, or a public Git repository with Trivy, then review one clear summary of the results.</p>
        <div className="intro-actions">
          <button className="primary-button" onClick={onRun} disabled={isScanning}>
            {isScanning ? <span className="spinner" aria-hidden="true" /> : <Play size={16} fill="currentColor" />}
            {isScanning ? 'Scanning…' : hasRun ? 'Configure another scan' : 'Configure a scan'}
          </button>
          <span className="scan-time"><span className="status-dot" /> Scan time depends on the target size</span>
        </div>
      </div>
      <div className="intro-art" aria-hidden="true">
        <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="art-glow" />
        <div className="shield-tile"><ShieldCheck size={63} strokeWidth={1.3} /></div>
        <span className="art-tag tag-top"><span className="tiny-dot green" /> SYSTEMS PROTECTED</span>
        <span className="art-tag tag-bottom"><span className="tiny-dot blue" /> CONTINUOUS MONITORING <ArrowUpRight size={12} /></span>
        <span className="art-star star-one">✳</span><span className="art-star star-two">✦</span>
      </div>
    </section>
  );
}
