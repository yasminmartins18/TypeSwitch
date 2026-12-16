"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import { SoundToggle } from "./SoundToggle";

const LINKS = [
  { href: "/jogar", label: "Jogar" },
  { href: "/arquivo", label: "Arquivo" },
  { href: "/estatisticas", label: "Estatísticas" },
  { href: "/como-jogar", label: "Como jogar" },
];

export function Header() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href="/" className="wordmark" aria-label="TypeSwitch — página inicial">
          <span className="wordmark__tile" aria-hidden="true">
            T
          </span>
          <span className="wordmark__text">
            Type<span>Switch</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Navegação principal">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="site-nav__link"
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="site-header__actions">
          <ThemeToggle compact />
          <SoundToggle compact />
          <Link href="/jogar" className="button button--small button--ink header-cta">
            Jogar hoje
          </Link>
          <details className="mobile-menu">
            <summary className="icon-button" aria-label="Abrir menu">
              <span aria-hidden="true">≡</span>
            </summary>
            <div className="mobile-menu__panel">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/perfect">Perfect Switch</Link>
              <Link href="/double">Double Switch</Link>
              <Link href="/treinar">Treino livre</Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
