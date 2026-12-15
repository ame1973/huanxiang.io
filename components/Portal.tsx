import { content, type Locale } from '@/lib/content';
import { getRepoStatus, getRecentCommits } from '@/lib/github';
import Terminal from '@/components/Terminal';
import LangLink from '@/components/LangLink';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import BootSequence from '@/components/BootSequence';
import CopyEmail from '@/components/CopyEmail';
import RebootButton from '@/components/RebootButton';

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'huanxiang.io',
      url: 'https://huanxiang.io',
      inLanguage: ['en', 'zh-Hant'],
    },
    {
      '@type': 'Person',
      name: 'HuanXiang',
      alternateName: 'Jimmy',
      url: 'https://huanxiang.io',
      sameAs: ['https://github.com/ame1973'],
    },
  ],
};

function fmtDate(iso: string | null, locale: Locale): string | null {
  if (!iso) return null;
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'zh-Hant', {
    year: 'numeric', month: 'short', day: 'numeric',
  }).format(new Date(iso));
}

export default async function Portal({ locale }: { locale: Locale }) {
  const t = content[locale];
  const statuses = await Promise.all(t.products.map((p) => getRepoStatus(p.repoSlug)));
  const commits = await getRecentCommits(t.products.map((p) => p.repoSlug));
  return (
    <div className="shell">
      <BootSequence />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="topbar">
        <a className="brand" href={locale === 'en' ? '/' : '/zh-Hant/'}>
          <span className="prompt-mark">&gt;_</span> huanxiang.io
        </a>
        <nav aria-label="Primary">
          <a href="#products">{t.productsTitle}</a>
          <a href="https://blog.huanxiang.io">{t.blogTitle}</a>
          <a href="#contact">{t.contactTitle}</a>
          <ThemeSwitcher locale={locale} />
          <RebootButton />
          <LangLink locale={locale} href={t.langHref} label={t.langLabel} />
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
              <Terminal locale={locale} />
            </div>
          </div>
        </section>

        <section id="products" aria-labelledby="products-title">
          <h2 id="products-title" className="section-title">
            <span className="sigil">#</span> {t.productsTitle}
          </h2>
          <div className="grid">
            {t.products.map((p, i) => (
              <article className="card" key={p.id}>
                <div className="card-head">
                  <span className="dir">{p.dir}</span>
                  <span className="status">{p.status}</span>
                </div>
                <h3>{p.name}</h3>
                <p className="summary">{p.summary}</p>
                <a className={`shot ${p.imageFit}`} href={p.site} aria-label={p.name}>
                  <img src={p.image} alt={p.imageAlt} loading="lazy" width={1100} height={619} />
                </a>
                {(statuses[i].latestRelease || statuses[i].updatedAt) && (
                  <p className="repo-status">
                    {statuses[i].latestRelease && (
                      <span>{t.latest} {statuses[i].latestRelease}{fmtDate(statuses[i].releaseDate, locale) ? ` · ${fmtDate(statuses[i].releaseDate, locale)}` : ''}</span>
                    )}
                    {!statuses[i].latestRelease && statuses[i].updatedAt && (
                      <span>{t.updated} {fmtDate(statuses[i].updatedAt, locale)}</span>
                    )}
                  </p>
                )}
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

        {commits.length > 0 && (
          <section id="activity" aria-labelledby="activity-title">
            <h2 id="activity-title" className="section-title">
              <span className="sigil">#</span> {t.activityTitle}
            </h2>
            <p className="cmd">
              <span className="sigil">$</span> git log --products -{commits.length}
            </p>
            <ul className="activity">
              {commits.map((c) => (
                <li key={c.url}>
                  <span className="activity-date">{c.date.slice(0, 10)}</span>
                  <span className="activity-repo">{c.repo}</span>
                  <a href={c.url}>{c.message}</a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="in-development" aria-labelledby="in-dev-title">
          <h2 id="in-dev-title" className="section-title">
            <span className="sigil">#</span> {t.inDevTitle}
          </h2>
          <p className="intro">{t.inDevText}</p>
          <div className="grid in-dev-grid">
            {t.inDevProjects.map((project) => (
              <a
                className="card in-dev-card"
                key={project.dir}
                href={project.repo}
                target="_blank"
                rel="noreferrer"
              >
                <div className="card-head">
                  <span className="dir">{project.dir}</span>
                </div>
                <h3>{project.name}</h3>
                <p className="desc">{project.blurb}</p>
                <p className="desc in-dev-link">
                  <span className="sigil">$</span> open github ↗
                </p>
              </a>
            ))}
          </div>
        </section>

        <section id="stack" aria-labelledby="stack-title">
          <h2 id="stack-title" className="section-title">
            <span className="sigil">#</span> {t.skillsTitle}
          </h2>
          <div className="skills-grid">
            {t.skills.map((group) => (
              <div className="skills-group" key={group.group}>
                <h3>{group.group}</h3>
                <ul>
                  {group.items.map(([name, level]) => (
                    <li key={name as string}>
                      <span className="skill-name">{name}</span>
                      <span className="skill-bar" aria-label={`${level}/5`}>
                        {'█'.repeat(level as number)}{'░'.repeat(5 - (level as number))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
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
            <CopyEmail locale={locale} />
            <a className="btn" href="/huanxiang.vcf" download>
              {t.downloadCard}
            </a>
          </div>
          <figure className="qr">
            <img src="/contact-qr.png" alt={t.scanQr} width={168} height={168} loading="lazy" />
            <figcaption>{t.scanQr}</figcaption>
          </figure>
        </section>
      </main>

      <footer>
        <span>© {new Date().getFullYear()} HuanXiang</span>
        <span>{t.footer}</span>
      </footer>
    </div>
  );
}
