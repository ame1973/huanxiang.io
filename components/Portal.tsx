import { content, type Locale } from '@/lib/content';

export default function Portal({ locale }: { locale: Locale }) {
  const t = content[locale];
  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href={locale === 'en' ? '/' : '/zh-Hant/'}>
          <span className="prompt-mark">&gt;_</span> huanxiang.io
        </a>
        <nav aria-label="Primary">
          <a href="#products">{t.productsTitle}</a>
          <a href="#contact">{t.contactTitle}</a>
          <a className="lang" href={t.langHref} hrefLang={locale === 'en' ? 'zh-Hant' : 'en'}>
            {t.langLabel}
          </a>
        </nav>
      </header>

      <main>
        <section className="hero" aria-labelledby="name">
          <div className="window">
            <div className="window-bar" aria-hidden="true">
              <span className="dot red" />
              <span className="dot amber" />
              <span className="dot green" />
              <span className="window-title">huanxiang@portal: ~</span>
            </div>
            <div className="hero-body">
              <p className="cmd">
                <span className="sigil">$</span> {t.whoami}
              </p>
              <div className="identity">
                {/* GitHub avatar, kept in sync with the GitHub profile. */}
                <img
                  className="avatar"
                  src="https://github.com/ame1973.png?size=192"
                  alt="HuanXiang GitHub avatar"
                  width={96}
                  height={96}
                />
                <div>
                  <h1 id="name">
                    {t.name} <span className="aka">/ {t.aka}</span>
                  </h1>
                  <p className="tagline">{t.tagline}</p>
                </div>
              </div>
              <p className="intro">{t.intro}</p>
              <p className="cmd muted">
                <span className="sigil">$</span> {t.productsCmd}
                <span className="cursor" aria-hidden="true" />
              </p>
            </div>
          </div>
        </section>

        <section id="products" aria-labelledby="products-title">
          <h2 id="products-title" className="section-title">
            <span className="sigil">#</span> {t.productsTitle}
          </h2>
          <div className="grid">
            {t.products.map((p) => (
              <article className="card" key={p.id}>
                <div className="card-head">
                  <span className="dir">{p.dir}</span>
                  <span className="status">{p.status}</span>
                </div>
                <h3>{p.name}</h3>
                <p className="summary">{p.summary}</p>
                <p className="desc">{p.description}</p>
                <div className="terminal" aria-hidden="true">
                  {p.terminal.map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
                <ul className="features">
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <div className="tags">
                  {p.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="actions">
                  <a className="btn primary" href={p.site}>
                    {t.visit} →
                  </a>
                  <a className="btn" href={p.repo}>
                    {t.source}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="section-title">
            <span className="sigil">#</span> {t.contactTitle}
          </h2>
          <p className="cmd">
            <span className="sigil">$</span> {t.contactCmd}
          </p>
          <p>{t.contactText}</p>
          <div className="actions">
            <a className="btn primary" href="https://github.com/ame1973">
              GitHub · @ame1973
            </a>
            <a className="btn" href="mailto:info@huanxiang.io">
              info@huanxiang.io
            </a>
          </div>
        </section>
      </main>

      <footer>
        <span>© {new Date().getFullYear()} HuanXiang</span>
        <span>{t.footer}</span>
      </footer>
    </div>
  );
}
