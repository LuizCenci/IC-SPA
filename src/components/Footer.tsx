import './Footer.css';

const REPO_URL = 'https://github.com/LuizCenci/IC-SPA';

export function Footer() {
  return (
    <footer className="site-footer">
      <p>Valores estimados; confira os preços reais.</p>
      <p className="site-footer__meta">
        <a href={REPO_URL} target="_blank" rel="noreferrer noopener">
          Repositório no GitHub
        </a>
        <span>{`v${__APP_VERSION__}`}</span>
      </p>
    </footer>
  );
}
