import { useLayoutEffect, useState } from 'react';
import { ShieldCheck, Moon, Sun } from '@phosphor-icons/react';

function getInitialTheme() {
  const savedTheme = window.localStorage.getItem('cloudguard-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return 'dark';
}

export default function AppHeader() {
  const [theme, setTheme] = useState(getInitialTheme);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('cloudguard-theme', theme);
  }, [theme]);

  return (
    <header className="topbar">
      <a className="brand" href="#main" aria-label="CloudGuard home">
        <span className="brand-mark"><ShieldCheck size={19} strokeWidth={2.3} /></span>
        <span>cloudguard</span>
      </a>
      <div className="topbar-right">
        <span className="demo-pill"><span className="demo-dot" /> LOCAL DEMO</span>
        <button className="icon-button theme-toggle" type="button" onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
