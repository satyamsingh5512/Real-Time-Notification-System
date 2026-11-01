import { useEffect, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/brand/BrandMark';
import { Button } from '@/components/ui/button';
import { NAV_ITEMS } from './content';
import { cn } from '@/lib/utils';

/**
 * Marketing header.
 *
 * Two behaviours earn their keep here:
 *
 *  1. **Band-aware contrast.** The hero is a dark shader band, so the header cannot use
 *     the theme's foreground tokens while it overlaps it — dark ink on navy is
 *     unreadable in light mode. While `atTop` it uses the theme-invariant `--hero-*`
 *     tokens and the `inverse` button variant; once scrolled it hands back to the normal
 *     themed surface.
 *  2. **Scroll spy.** The active section is highlighted as it enters the middle of the
 *     viewport, so the nav doubles as position feedback on a long page.
 */
export function SiteHeader() {
  const [atTop, setAtTop] = useState(true);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(NAV_ITEMS[0]?.href ?? '');

  /*
   * While the mobile sheet is open the header must take its solid themed surface even at
   * the top of the page: the sheet below it is light, and leaving the bar transparent
   * would split the panel into a dark strip above a light one.
   */
  const overBand = atTop && !open;

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.querySelector<HTMLElement>(item.href)).filter(
      (node): node is HTMLElement => node !== null,
    );
    if (sections.length === 0) return;

    // `rootMargin` pulls the detection line up to the upper third of the viewport: a
    // section counts as active once its heading is comfortably readable, not the instant
    // its first pixel touches the bottom of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) setActive(`#${visible.target.id}`);
      },
      { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // The sheet is a modal surface: lock the page behind it and close on Escape.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const navLinkClass = (href: string, mobile = false) =>
    cn(
      'relative rounded-md font-medium transition-colors duration-150',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      overBand && !mobile
        ? active === href
          ? 'text-hero-fg'
          : 'text-hero-fg-muted hover:text-hero-fg'
        : active === href
          ? 'text-foreground'
          : 'text-muted-foreground hover:text-foreground',
      mobile && 'text-base text-foreground hover:bg-accent',
    );

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300',
        overBand
          ? 'border-b border-transparent bg-transparent'
          : 'border-b border-border bg-background/80 backdrop-blur-xl backdrop-saturate-150',
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandMark className="size-8 shrink-0 rounded-[9px] transition-transform duration-300 group-hover:scale-105" />
          <span
            className={cn(
              'text-[0.9375rem] font-semibold tracking-tight transition-colors',
              overBand ? 'text-hero-fg' : 'text-foreground',
            )}
          >
            Notify
          </span>
        </Link>

        <nav aria-label="Sections" className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(navLinkClass(item.href), 'px-3 py-2 text-sm')}
            >
              {item.label}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-3 -bottom-px h-px origin-left scale-x-0 rounded-full bg-current transition-transform duration-300',
                  active === item.href ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button asChild size="sm" variant={overBand ? 'inverse' : 'ghost'} className="hidden sm:inline-flex">
            <Link to="/login">Sign in</Link>
          </Button>
          {/*
            The primary CTA stays visible at every width. Hiding it below `sm` left the
            mobile header with only a hamburger and no way to convert without opening the
            sheet — the one action the page exists to drive.
          */}
          <Button asChild size="sm" className="mr-1 md:mr-0">
            <Link to="/register">
              <span className="hidden sm:inline">Get started</span>
              <span className="sm:hidden">Start</span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className={cn('size-11 md:hidden', overBand && 'text-hero-fg hover:bg-hero-surface')}
            aria-expanded={open}
            aria-controls="landing-mobile-nav"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {/* ---------------- Mobile sheet ---------------- */}
      <div
        id="landing-mobile-nav"
        hidden={!open}
        className="border-t border-border bg-background/95 backdrop-blur-xl md:hidden"
      >
        <nav aria-label="Sections" className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(navLinkClass(item.href, true), 'flex items-center justify-between px-3 py-2.5')}
            >
              {item.label}
              <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground" />
            </a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4">
            <Button asChild variant="outline">
              <Link to="/login" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            </Button>
            <Button asChild>
              <Link to="/register" onClick={() => setOpen(false)}>
                Get started
              </Link>
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}