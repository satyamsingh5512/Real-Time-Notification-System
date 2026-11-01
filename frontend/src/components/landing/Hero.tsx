import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Radio, ShieldCheck, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motionEnabled } from '@/animations/motion';
import { gsap, MOTION } from '@/animations/motion';
import { ShaderBackground } from './ShaderBackground';
import { CHANNELS, ROUTES, TRUST_CHIPS } from './content';
import { RadioFilter } from './primitives';

type ChannelFilter = 'ALL' | (typeof CHANNELS)[number]['id'];

/**
 * Hero (spec §8, §35).
 *
 * The shader band sits behind everything in its own isolated component and never
 * intercepts pointer events. Four things earn the "premium" read:
 *
 *  - a **seam**: the band fades into `--background` instead of ending on a hard
 *    horizontal edge, so the page reads as one surface rather than a banner bolted on
 *    top of a document.
 *  - a **product with behaviour**: the right column is a live inspector, not a mockup.
 *    Picking one of the eight events shows its real Kafka topic and a payload whose keys
 *    are the attributes `EventMessageValidator` actually requires; picking a channel
 *    filters the fan-out that `EventChannelRouting` would dispatch.
 *  - **the field answers the interaction**: the selection feeds `activeSignal` into the
 *    shader, so the wavefront in the lattice moves to the thing you just picked.
 *  - **restrained `backdrop-filter`**: only the workbench panel blurs. The eyebrow and
 *    trust chips sit over an already smooth, dark field, so blurring them cost a full
 *    backdrop readback per element and changed nothing visible.
 */
export function Hero() {
  const [filter, setFilter] = useState<ChannelFilter>('ALL');
  const [eventIndex, setEventIndex] = useState(0);
  const inspectorRef = useRef<HTMLDivElement>(null);

  const active = ROUTES[eventIndex] ?? ROUTES[0];

  const visibleEvents = useMemo(
    () => (filter === 'ALL' ? ROUTES : ROUTES.filter((route) => route.channels.includes(filter))),
    [filter],
  );

  const channelById = useMemo(() => new Map(CHANNELS.map((channel) => [channel.id, channel])), []);

  /*
   * Selecting an event cross-fades the inspector.
   *
   * `fromTo` with `immediateRender: false` is the same rule the scroll reveals follow: a
   * plain `from()` would write the start state on mount, so a failed module load or a
   * reduced-motion first paint would leave the payload panel blank — an animation gating
   * content, which spec §5.2 forbids.
   */
  useEffect(() => {
    const node = inspectorRef.current;
    if (!node || !motionEnabled()) return;
    gsap.fromTo(
      node,
      { opacity: 0, y: MOTION.rise * 0.5 },
      {
        opacity: 1,
        y: 0,
        duration: MOTION.fast,
        ease: 'power2.out',
        immediateRender: false,
        overwrite: 'auto',
      },
    );
  }, [eventIndex]);

  /*
   * Selection → shader. The event index moves the wavefront; the channel filter biases it
   * the other way, so the two controls never look like they drive the same thing.
   */
  const signal = useMemo(() => {
    const fromEvent = eventIndex / Math.max(ROUTES.length - 1, 1);
    const fromChannel = filter === 'ALL' ? 0.5 : CHANNELS.findIndex((c) => c.id === filter) / 4;
    return Math.min(0.99, Math.max(0.01, fromEvent * 0.65 + fromChannel * 0.35));
  }, [eventIndex, filter]);

  const channelOptions = useMemo(
    () => [
      { value: 'ALL' as ChannelFilter, label: `All (${CHANNELS.length})` },
      ...CHANNELS.map((channel) => ({ value: channel.id as ChannelFilter, label: channel.label })),
    ],
    [],
  );

  return (
    <section className="relative isolate overflow-hidden">
      <ShaderBackground className="-z-10" activeSignal={signal} />

      {/* Grid + aurora: adds structure to the field without competing with the lattice. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-[0.06] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-28 sm:px-6 sm:pb-24 sm:pt-36 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-12">
          {/* ---------------- Copy ---------------- */}
          <div className="min-w-0">
            <p
              data-intro="eyebrow"
              className="inline-flex items-center gap-2 rounded-full border border-hero-border bg-hero-surface px-3 py-1 text-xs font-medium text-hero-fg-muted"
            >
              <span aria-hidden="true" className="relative flex size-1.5">
                <span className="absolute inline-flex size-full rounded-full bg-hero-accent opacity-75 animate-ping" />
                <span className="relative inline-flex size-1.5 rounded-full bg-hero-accent" />
              </span>
              8 Kafka topics · 5 delivery channels · hexagonal core
            </p>

            <h1
              data-intro="headline"
              className="mt-6 text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.025em] text-balance text-hero-fg sm:text-[3rem] lg:text-[3.5rem]"
            >
              <span data-intro="line" className="block">
                Deterministic multi-channel
              </span>
              {/*
                The accent phrase is a **solid colour**, not a `bg-clip-text` gradient.

                A gradient fill forces `color: transparent`, which makes the word invisible
                in Windows High Contrast Mode, in `forced-colors`, and anywhere
                `background-clip: text` is unsupported — the text stays in the
                accessibility tree but nothing paints it. It is also unverifiable: the
                contrast suite reads computed colours, so a transparent one measured as
                black-on-black. A solid accent keeps the emphasis and stays legible.
              */}
              <span data-intro="line" className="block">
                notification <span className="text-hero-accent">infrastructure</span>
              </span>
            </h1>

            <p
              data-intro="description"
              className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-hero-fg-muted sm:text-lg"
            >
              Upstream services publish domain events. Notify ingests them from Kafka, validates
              the schema before anything is persisted, evaluates each user's intent, quiet hours,
              caps and digests, then dispatches through a strategy per channel — with retries, a
              dead-letter queue and a live WebSocket path.
            </p>

            <div data-intro="cta" className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 px-6 text-[0.9375rem]">
                <Link to="/register">
                  Get started
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="inverse" size="lg" className="h-12 px-6 text-[0.9375rem]">
                <Link to="/login">Sign in</Link>
              </Button>
            </div>

            {/* Verified counters. `tabular` stops the digits jittering on narrow layouts
                where these reflow between two and four columns. */}
            <dl
              data-intro="trust"
              className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4"
            >
              {[
                { value: '8', label: 'Event topics' },
                { value: '5', label: 'Channels' },
                { value: '4', label: 'Pipeline stages' },
                { value: '3', label: 'RBAC roles' },
              ].map((counter) => (
                <div key={counter.label} className="min-w-0 border-l border-hero-border pl-3">
                  <dt className="sr-only">{counter.label}</dt>
                  <dd>
                    <span className="block text-2xl font-semibold tabular text-hero-fg">
                      {counter.value}
                    </span>
                    <span className="mt-0.5 block text-xs text-hero-fg-muted">{counter.label}</span>
                  </dd>
                </div>
              ))}
            </dl>

            <ul className="mt-8 flex flex-wrap items-center gap-2">
              {TRUST_CHIPS.map((chip) => (
                <li
                  key={chip.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-hero-border bg-hero-surface px-3 py-1.5 text-xs text-hero-fg-muted"
                >
                  <chip.icon className="size-3.5" aria-hidden="true" />
                  {chip.label}
                </li>
              ))}
            </ul>
          </div>

          {/* ---------------- Live event workbench ---------------- */}
          <div data-intro="preview" className="relative min-w-0 pb-9 text-hero-fg">
            {/* Depth: a soft halo instead of a hard drop shadow, so the panel floats over
                the field without looking pasted on. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklab,var(--hero-accent)_12%,transparent),transparent_70%)] blur-xl"
            />

            <div className="overflow-hidden rounded-xl border border-hero-border-strong bg-hero-surface/85 text-hero-fg shadow-2xl backdrop-blur-xl">
              {/* header */}
              <div className="flex items-center gap-2 border-b border-hero-border px-4 py-3">
                <Radio className="size-3.5 shrink-0 text-hero-fg-muted" aria-hidden="true" />
                <span className="min-w-0 truncate font-mono text-[11px] text-hero-fg-muted">
                  EventChannelRouting.java
                </span>
                <span
                  className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hero-border bg-hero-surface px-2 py-0.5 text-[10px] font-medium text-hero-fg-muted"
                >
                  <ShieldCheck className="size-3 text-hero-accent" aria-hidden="true" />
                  schema validated
                </span>
              </div>

              {/* channel filter */}
              <div className="border-b border-hero-border px-4 py-3">
                <RadioFilter
                  label="Filter events by delivery channel"
                  tone="band"
                  size="md"
                  options={channelOptions}
                  value={filter}
                  onChange={setFilter}
                />
              </div>

              {/* payload inspector */}
              <div ref={inspectorRef} className="border-b border-hero-border px-4 py-3.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="font-mono text-[11px] text-hero-fg">{active?.topic}</span>
                  <span aria-hidden="true" className="h-3 w-px bg-hero-border-strong" />
                  <span className="text-[11px] tabular text-hero-fg-muted">
                    {active?.channels.length} channels
                  </span>
                </div>
                <pre className="mt-2.5 max-w-full overflow-x-auto font-mono text-[11px] leading-relaxed text-hero-fg-muted">
                  <code>{active?.sample}</code>
                </pre>
                {/* Fan-out chips: which provider each routed channel dispatches to. */}
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {active?.channels.map((id) => {
                    const channel = channelById.get(id);
                    if (!channel) return null;
                    return (
                      <li
                        key={id}
                        className="inline-flex items-center gap-1.5 rounded-full border border-hero-border bg-hero-surface px-2 py-0.5 text-[10px] text-hero-fg-muted"
                      >
                        <channel.icon className="size-3 text-hero-accent" aria-hidden="true" />
                        {channel.provider}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* event list */}
              <div className="relative">
                <ul
                  className="max-h-[15.5rem] divide-y divide-hero-border overflow-y-auto"
                  role="list"
                >
                  {visibleEvents.map((route) => {
                    const selected = route.event === active?.event;
                    return (
                      <li key={route.event}>
                        <button
                          type="button"
                          onClick={() => setEventIndex(ROUTES.indexOf(route))}
                          aria-pressed={selected}
                          className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-hero-accent ${
                            selected ? 'bg-hero-surface-raised' : 'hover:bg-hero-surface'
                          }`}
                        >
                          {/*
                            Selection is a leading rail, not a colour change on the row. Colour
                            alone is not a signal — a screen reader and a colour-blind user get
                            nothing from it. The rail plus `aria-pressed` gives both.
                          */}
                          <span
                            aria-hidden="true"
                            className={`h-8 w-0.5 shrink-0 rounded-full transition-opacity duration-200 ${
                              selected ? 'bg-hero-accent opacity-100' : 'opacity-0'
                            }`}
                          />
                          <span
                            aria-hidden="true"
                            className="flex size-7 shrink-0 items-center justify-center rounded-md border border-hero-border bg-hero-surface text-hero-fg-muted"
                          >
                            <route.icon className="size-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-mono text-xs font-medium text-hero-fg">
                              {route.event}
                            </span>
                            <span className="block truncate text-[11px] text-hero-fg-muted">
                              {route.description}
                            </span>
                          </span>
                          <span className="shrink-0 text-[10px] tabular text-hero-fg-muted">
                            {route.channels.length}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {/*
                  Scroll affordance. The list is taller than its box by design, so the last
                  visible row is cut in half — a hard crop reads as a rendering bug. Fading the
                  bottom edge instead says "there is more", and it costs one gradient.
                */}
                {visibleEvents.length > 5 ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-[linear-gradient(to_bottom,transparent,rgb(10_14_22/0.92))]"
                  />
                ) : null}
              </div>

              {/* footer strip */}
              <div className="flex items-center gap-3 border-t border-hero-border px-4 py-3 text-[11px] text-hero-fg-muted">
                <span className="font-mono tabular">
                  {visibleEvents.length}/{ROUTES.length} events
                </span>
                <span aria-hidden="true" className="h-3 w-px bg-hero-border-strong" />
                <span className="truncate font-mono">
                  {filter === 'ALL' ? 'all channels' : `${filter.toLowerCase()} only`}
                </span>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-hero-accent animate-pulse-subtle"
                  />
                  connected
                </span>
              </div>
            </div>

            {/* Floating delivery receipt. Sits in the reserved strip below the panel so it
                breaks the silhouette without ever covering list content. */}
            <div
              aria-hidden="true"
              className="absolute -bottom-3 left-2 hidden items-center gap-3 rounded-xl border border-hero-border-strong bg-hero-surface-raised/95 px-3.5 py-2.5 shadow-xl backdrop-blur-xl animate-float sm:flex lg:left-6"
            >
              <span className="flex size-7 items-center justify-center rounded-full bg-hero-accent/15 text-hero-accent">
                <Check className="size-3.5" />
              </span>
              <span className="leading-tight">
                <span className="block text-xs font-medium text-hero-fg">Delivered · WebSocket</span>
                <span className="block font-mono text-[10px] text-hero-fg-muted">retry 0 · 214 ms</span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="absolute -right-3 -top-4 hidden items-center gap-2 rounded-lg border border-hero-border bg-hero-surface-raised/95 px-2.5 py-1.5 shadow-lg backdrop-blur-xl sm:flex"
            >
              <Zap className="size-3 text-hero-accent" />
              <span className="font-mono text-[10px] text-hero-fg-muted">notification.retry</span>
            </div>
          </div>
        </div>
      </div>

      {/* Seam: the band dissolves into the page instead of ending on a hard edge. Kept short
          and late-starting so it seats the band without fogging the trust chips. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 bg-[linear-gradient(to_bottom,transparent,var(--color-background))]"
      />
    </section>
  );
}