import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Shared page rhythm. One definition so every band lines up on the same grid. */
export function Container({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>;
}

/**
 * Section header: eyebrow, headline, supporting line.
 *
 * The hairline that follows the eyebrow is the recurring detail that ties the page
 * together — it repeats at the same offset in every band, which is what makes a long
 * scrolling page feel designed rather than assembled.
 *
 * `id`/`headingId` exist so a section can point `aria-labelledby` at its own heading —
 * required once a band becomes an interactive region with its own labelled control.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  headingId,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  headingId?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className,
      )}
    >
      <div className={cn('min-w-0 max-w-2xl', align === 'center' && 'mx-auto')}>
        <p className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
          <span aria-hidden="true" className="h-px w-6 bg-primary/50" />
          {eyebrow}
        </p>
        <h2 id={headingId} className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Standard vertical rhythm for a page band. */
export function Section({
  id,
  className,
  children,
  surface = false,
  labelledBy,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  surface?: boolean;
  /** `aria-labelledby` target, so a band can expose its heading to assistive tech. */
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        'scroll-mt-20 py-20 sm:py-28',
        surface && 'border-y border-border bg-muted/30',
        className,
      )}
      data-reveal
    >
      <Container>{children}</Container>
    </section>
  );
}

/** Small monospace label used for codes, topics and counts. */
export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('font-mono text-xs text-muted-foreground', className)}>{children}</span>
  );
}

/**
 * Cursor-tracked spotlight card.
 *
 * The pointer position is written straight to two CSS custom properties on the element —
 * never to React state. At this frequency (a `pointermove` per frame across a grid of
 * cards) a state update per move would re-render the band and repaint every sibling; a
 * custom property change is a compositor-only repaint of one element.
 *
 * The gradient reads the accent at a fixed 10% alpha. It is decorative: it never carries
 * meaning, so it is `aria-hidden` and never animates under reduced motion beyond opacity.
 */
export function SpotlightCard({
  children,
  className,
  radius = 480,
  intensity = 0.1,
  interactive = true,
  as: Component = 'div',
}: {
  children: ReactNode;
  className?: string;
  /** Radius of the radial highlight in px. */
  radius?: number;
  /** Peak alpha of the accent highlight, 0–1. */
  intensity?: number;
  /** When false the highlight still tracks the cursor but never fades in. */
  interactive?: boolean;
  as?: 'div' | 'article' | 'li';
}) {
  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const target = event.currentTarget;
    const rect = target.getBoundingClientRect();
    target.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    target.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  const style = {
    '--spot-radius': `${radius}px`,
    '--spot-alpha': String(intensity),
  } as CSSProperties;

  return (
    <Component
      onPointerMove={interactive ? handlePointerMove : undefined}
      style={style}
      className={cn('group/spot relative isolate min-w-0 overflow-hidden', className)}
      data-spotlight=""
    >
      {children}
      {/* The highlight: opacity only, so it stays on the compositor. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300',
          'opacity-0 group-hover/spot:opacity-100',
        )}
        style={{
          background: `radial-gradient(var(--spot-radius) circle at var(--spot-x, 50%) var(--spot-y, 0%), color-mix(in oklab, var(--color-primary) var(--spot-alpha), transparent), transparent 70%)`,
        }}
      />
    </Component>
  );
}

export interface RadioOption<T extends string> {
  value: T;
  label: ReactNode;
  /** Accessible name when the visible label is an icon or abbreviated. */
  srLabel?: string;
}

/**
 * A real radio group: `role="radiogroup"` with `role="radio"` children, roving tabindex
 * and arrow-key navigation.
 *
 * Why not buttons with `aria-pressed`: a filter set is single-choice, and a radiogroup is
 * what a screen reader announces as "3 of 6". Pressed-toggle buttons announce each pill as
 * an independent toggle and lose the "you may pick one" contract. The radiogroup also gets
 * arrow-key navigation and a single tab stop for free from the pattern.
 *
 * Keyboard contract: ←/→ and ↑/↓ move and select, Home/End jump to the ends. Selection
 * follows focus, which is the standard behaviour for a radio group.
 */
export function RadioFilter<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
  itemClassName,
  tone = 'page',
  size = 'sm',
}: {
  /** Visible or screen-reader-only group label. */
  label: string;
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  itemClassName?: string;
  /** `page` for themed surfaces, `band` for surfaces over the dark hero. */
  tone?: 'page' | 'band';
  size?: 'sm' | 'md';
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const group = event.currentTarget;
    const radios = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]'));

    /*
     * Move from the FOCUSED radio, not the selected one.
     *
     * Those are the same element in the steady state, but not on the first keypress: a
     * user can focus an unselected radio (a script, a restored focus position, or focus
     * arriving before the selection settles) and the first arrow press must advance from
     * where the keyboard actually is. Deriving from `value` instead silently no-ops.
     */
    const focusedIndex = radios.findIndex((node) => node === document.activeElement);
    const current = focusedIndex !== -1 ? focusedIndex : options.findIndex((o) => o.value === value);
    if (current === -1) return;

    const last = options.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = current === last ? 0 : current + 1;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = current === 0 ? last : current - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      default:
        return;
    }

    event.preventDefault();
    const target = options[next];
    if (!target) return;
    onChange(target.value);
    // Move DOM focus with the selection so the next arrow press continues from here.
    radios[next]?.focus();
  };

  const overBand = tone === 'band';

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex flex-wrap items-center gap-1.5', className)}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            // Roving tabindex: the group is one tab stop, arrows move within it.
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors duration-150',
              size === 'md' ? 'min-h-11 px-3.5 text-xs' : 'h-8 px-3 text-[11px]',
              overBand
                ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hero-accent focus-visible:ring-offset-1 focus-visible:ring-offset-transparent'
                : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              selected
                ? overBand
                  ? 'border-hero-border-strong bg-hero-surface-raised text-hero-fg'
                  : 'border-primary/30 bg-primary/10 text-primary'
                : overBand
                  ? 'border-transparent text-hero-fg-muted hover:bg-hero-surface hover:text-hero-fg'
                  : 'border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              itemClassName,
            )}
          >
            {option.label}
            {option.srLabel ? <span className="sr-only">{option.srLabel}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A two-line code chip: the key in muted ink, the value in the foreground. Used instead of
 * shipping a syntax highlighter for a handful of spans.
 */
export function CodeChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-block max-w-full truncate rounded-md border border-border bg-muted/50 px-2 py-1 font-mono text-[11px] text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  );
}