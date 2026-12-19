import './globals.css';

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <main className="not-found">
            <div className="window">
              <div className="window-bar" aria-hidden="true">
                <span className="dot red" />
                <span className="dot amber" />
                <span className="dot green" />
                <span className="window-title">huanxiang@portal: ~</span>
              </div>
              <div className="hero-body">
                <p className="cmd">
                  <span className="sigil">$</span> cd /this-page
                </p>
                <h1>404</h1>
                <p className="intro">
                  bash: cd: /this-page: No such file or directory
                </p>
                <div className="actions">
                  <a className="btn primary" href="/">
                    cd ~ →
                  </a>
                  <a className="btn" href="/zh-Hant/">
                    繁體中文
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
        <script
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token": "aacb6e8fa7a6461989084a4eca88b350"}'
        />
      </body>
    </html>
  );
}
