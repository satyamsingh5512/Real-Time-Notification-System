import { useMemo, useState } from 'react';
import { ArrowRight, Check, Minus, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/brand/BrandMark';
import {
  API_GROUPS,
  ATTENTION_ITEMS,
  CHANNELS,
  OPERATIONS_ITEMS,
  PIPELINE_STAGES,
  QUICKSTART,
  RBAC_MATRIX,
  RETENTION_ITEM,
  ROUTES,
  SECURITY_ITEMS,
  STATS,
  TELEMETRY,
  WS_FRAMES,
} from './content';
import {
  CodeChip,
  Container,
  Mono,
  RadioFilter,
  Section,
  SectionHeading,
  SpotlightCard,
} from './primitives';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ stats */

export function StatsBand() {
  return (
    <section className="border-y border-border bg-muted/30 py-10 sm:py-12" data-reveal>
      <Container>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <SpotlightCard
              key={stat.label}
              className="rounded-lg border border-border bg-card p-5 shadow-sm"
              radius={360}
            >
              <div className="min-w-0">
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block text-3xl font-semibold tabular tracking-[-0.02em] text-foreground sm:text-4xl">
                    {stat.value}
                  </span>
                  <span className="mt-1.5 block text-sm font-medium text-foreground">
                    {stat.label}
                  </span>
                  <span className="mt-1.5 block text-pretty text-xs leading-relaxed text-muted-foreground">
                    {stat.detail}
                  </span>
                </dd>
              </div>
            </SpotlightCard>
          ))}
        </dl>
      </Container>
    </section>
  );
}

/* --------------------------------------------------------------- pipeline */

/**
 * Aceternity-style animated beam between the four stages.
 *
 * `stroke-dashoffset` is the whole trick: the rail is a dashed path whose offset is
 * animated, so the highlight travels along the path using a GPU-friendly SVG property
 * rather than a JS tween per frame. Under reduced motion the dash is simply drawn solid —
 * the connector still communicates progression, it just stops moving.
 */
function PipelineBeam({ activeIndex }: { activeIndex: number }) {
  const stages = PIPELINE_STAGES.length;
  const lastIndex = stages - 1;

  return (
    <div aria-hidden="true" className="mt-10 hidden lg:block">
      <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="h-8 w-full">
        {/* base rail */}
        <line
          x1="12.5"
          y1="4"
          x2="87.5"
          y2="4"
          stroke="var(--color-border)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        {/* travelled portion: the rail up to the selected stage */}
        <line
          x1="12.5"
          y1="4"
          x2={12.5 + (activeIndex / lastIndex) * 75}
          y2="4"
          stroke="var(--color-primary)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          className="transition-[x2] duration-300 ease-out"
        />
        {/* moving highlight */}
        <line
          x1="12.5"
          y1="4"
          x2={12.5 + (activeIndex / lastIndex) * 75}
          y2="4"
          stroke="var(--color-primary)"
          strokeWidth="2"
          strokeDasharray="3 9"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="transition-[x2] duration-300 ease-out motion-safe:animate-beam"
        />
        {PIPELINE_STAGES.map((stage, index) => {
          const x = 12.5 + (index / lastIndex) * 75;
          return (
            <circle
              key={stage.step}
              cx={x}
              cy="4"
              r={index === activeIndex ? 2.4 : 1.6}
              fill={index <= activeIndex ? 'var(--color-primary)' : 'var(--color-border)'}
              className="transition-all duration-300 ease-out"
            />
          );
        })}
      </svg>
    </div>
  );
}

export function PipelineSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stage = PIPELINE_STAGES[activeIndex] ?? PIPELINE_STAGES[0];

  const stageOptions = useMemo(
    () =>
      PIPELINE_STAGES.map((item, index) => ({
        value: String(index),
        label: (
          <>
            <span className="tabular">{item.step}</span>
            <span>{item.title}</span>
          </>
        ),
      })),
    [],
  );

  if (!stage) return null;

  return (
    <Section id="pipeline" labelledBy="pipeline-heading">
      <SectionHeading
        headingId="pipeline-heading"
        eyebrow="Pipeline"
        title="Four stages, one shared code path"
        description="Every event type gets its own topic and listener for independent tuning — and then all of them delegate to the same handler, so the fan-out and delivery logic exists exactly once. Pick a stage to see what it guarantees."
      />

      <div className="mt-12">
        <RadioFilter
          label="Pipeline stage"
          size="md"
          options={stageOptions}
          value={String(activeIndex)}
          onChange={(value) => setActiveIndex(Number(value))}
        />
      </div>

      <PipelineBeam activeIndex={activeIndex} />

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1fr]">
        {/* stage card */}
        <SpotlightCard
          className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8"
          key={stage.step}
        >
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <stage.icon className="size-5" aria-hidden="true" />
            </span>
            <span className="font-mono text-sm tabular text-muted-foreground">{stage.step}</span>
          </div>
          <h3 className="mt-6 text-xl font-semibold tracking-tight text-balance">{stage.title}</h3>
          <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{stage.body}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {stage.ports.map((port) => (
              <CodeChip key={port}>{port}</CodeChip>
            ))}
          </div>
        </SpotlightCard>

        {/* invariants + failure mode */}
        <div className="grid gap-4">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <h3 className="text-base font-semibold tracking-tight">Verified invariants</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {stage.invariants.map((invariant) => (
                <li key={invariant} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                  >
                    <Check className="size-3" />
                  </span>
                  <span className="min-w-0 text-pretty text-sm leading-relaxed text-muted-foreground">
                    {invariant}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-6 sm:p-8">
            <h3 className="text-base font-semibold tracking-tight">When it fails</h3>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
              {stage.failure}
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* --------------------------------------------------------- routing explorer */

type ChannelFilter = 'ALL' | (typeof CHANNELS)[number]['id'];

export function RoutingSection() {
  const [channel, setChannel] = useState<ChannelFilter>('ALL');
  const [selected, setSelected] = useState(ROUTES[0]?.event ?? '');

  const active = ROUTES.find((route) => route.event === selected) ?? ROUTES[0];

  const channelOptions = useMemo(
    () => [
      { value: 'ALL' as ChannelFilter, label: 'All channels' },
      ...CHANNELS.map((item) => ({ value: item.id as ChannelFilter, label: item.label })),
    ],
    [],
  );

  return (
    <Section id="routing" surface labelledBy="routing-heading">
      <SectionHeading
        headingId="routing-heading"
        eyebrow="Routing"
        title="Every event type, and exactly where it goes"
        description="The fan-out table is code, not guesswork — it changes with a deploy and a review. Per-user preferences are then applied on top of it at delivery time, so one event can legitimately reach the same person on two channels and someone else on none."
      />

      <div className="mt-10">
        <RadioFilter
          label="Highlight a delivery channel"
          size="md"
          options={channelOptions}
          value={channel}
          onChange={setChannel}
        />
      </div>

      {/* the matrix */}
      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {/*
          A real table, not a grid of divs: the relationship between the row header and
          its cells is what a screen reader needs to announce, and it is why every cell
          carries text rather than only a filled square.
        */}
        <table className="w-full caption-bottom text-sm">
          <caption className="sr-only">
            Event type by delivery channel, transcribed from EventChannelRouting
          </caption>
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th
                scope="col"
                className="h-10 px-4 text-left align-middle text-xs font-medium uppercase tracking-wide text-muted-foreground"
              >
                Event
              </th>
              {CHANNELS.map((item) => {
                const dimmed = channel !== 'ALL' && channel !== item.id;
                return (
                  <th
                    key={item.id}
                    scope="col"
                    className={cn(
                      'h-10 px-3 text-center align-middle text-xs font-medium uppercase tracking-wide transition-opacity duration-200',
                      dimmed ? 'text-muted-foreground opacity-40' : 'text-foreground',
                    )}
                  >
                    <span className="sr-only">{item.label} </span>
                    {item.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {ROUTES.map((route) => {
              const isActive = route.event === active?.event;
              return (
                <tr
                  key={route.event}
                  className={cn(
                    'border-b border-border transition-colors duration-150 last:border-b-0',
                    isActive ? 'bg-accent' : 'hover:bg-muted/40',
                  )}
                >
                  <th scope="row" className="px-4 py-2.5 text-left align-middle font-normal">
                    <button
                      type="button"
                      onClick={() => setSelected(route.event)}
                      aria-pressed={isActive}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-md text-left transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                        'min-h-11 sm:min-h-0',
                        isActive ? 'text-foreground' : 'hover:text-foreground',
                      )}
                    >
                      <route.icon
                        className={cn('size-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground')}
                        aria-hidden="true"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-mono text-xs font-medium">
                          {route.event}
                        </span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {route.description}
                        </span>
                      </span>
                    </button>
                  </th>
                  {CHANNELS.map((item) => {
                    const routed = route.channels.includes(item.id);
                    const dimmed = channel !== 'ALL' && channel !== item.id;
                    return (
                      <td
                        key={item.id}
                        className={cn(
                          'px-3 py-2.5 text-center align-middle transition-opacity duration-200',
                          dimmed && 'opacity-35',
                        )}
                      >
                        {routed ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                            <Check className="size-3.5 text-primary" aria-hidden="true" />
                            Active
                            <span className="sr-only">
                              {route.event} routes to {item.label} via {item.provider}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Minus className="size-3.5" aria-hidden="true" />
                            <span aria-hidden="true">—</span>
                            <span className="sr-only">
                              {route.event} does not route to {item.label}
                            </span>
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* provider inspector */}
      <div className="mt-4 rounded-xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" className="font-mono">
            {active?.event}
          </Badge>
          <span className="text-sm text-muted-foreground">dispatches to</span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHANNELS.map((item) => {
            const routed = active?.channels.includes(item.id) ?? false;
            const dimmed = channel !== 'ALL' && channel !== item.id;
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className={cn(
                  'flex min-w-0 items-center gap-3 rounded-lg border p-3.5 transition-all duration-300',
                  routed
                    ? 'border-primary/30 bg-primary/[0.06] shadow-sm'
                    : 'border-dashed border-border bg-muted/20',
                  dimmed && 'opacity-40',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors',
                    routed ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{item.label}</span>
                  <span className="block truncate font-mono text-[11px] text-muted-foreground">
                    {routed ? item.impl : 'not routed'}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-6 border-t border-border pt-4 text-pretty text-sm text-muted-foreground">
          Transcribed from the platform's routing table. Users can mute an event type entirely,
          switch individual channels off, or hold everything outside their quiet hours — the
          table above is the ceiling, not the contract.
        </p>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------- attention */

function BentoCard({
  icon: Icon,
  title,
  body,
  code,
  className,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  code: string;
  className?: string;
}) {
  return (
    <SpotlightCard as="article" className={cn('rounded-lg border border-border bg-card p-6 shadow-sm', className)}>
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-[1.125rem]" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-base font-semibold tracking-tight text-balance">{title}</h3>
      <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{body}</p>
      <CodeChip className="mt-5">{code}</CodeChip>
    </SpotlightCard>
  );
}

export function AttentionSection() {
  const [feature, ...rest] = ATTENTION_ITEMS;

  return (
    <Section id="attention" labelledBy="attention-heading">
      <SectionHeading
        headingId="attention-heading"
        eyebrow="Attention"
        title="A notification nobody reads is a bug"
        description="The hard part of a notification platform is not sending. It is deciding what not to send — and making that decision configurable by the person receiving it."
      />

      <div className="mt-14 grid gap-4 lg:grid-cols-3 lg:items-start">
        {feature ? (
          <BentoCard
            icon={feature.icon}
            title={feature.title}
            body={feature.body}
            code={feature.code}
            className="p-7 lg:col-span-2 lg:p-9"
          />
        ) : null}

        {rest.map((item) => (
          <BentoCard key={item.title} icon={item.icon} title={item.title} body={item.body} code={item.code} />
        ))}

        {/* Retention sits in the same bento: an inbox that only ever grows is an
            attention problem too. */}
        <BentoCard
          icon={RETENTION_ITEM.icon}
          title={RETENTION_ITEM.title}
          body={RETENTION_ITEM.body}
          code={RETENTION_ITEM.code}
        />
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------- security */

export function SecuritySection() {
  return (
    <Section id="security" labelledBy="security-heading">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <SectionHeading
          headingId="security-heading"
          eyebrow="Security"
          title="Enforced at every boundary"
          description="Isolation is a server-side property. Hiding a menu item is a usability decision, never the control itself."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {SECURITY_ITEMS.map((item) => (
            <SpotlightCard
              key={item.title}
              className="flex gap-3.5 rounded-lg border border-border bg-background p-5"
              radius={320}
            >
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-primary">
                <item.icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold tracking-tight">{item.title}</span>
                <span className="mt-1 block text-pretty text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </span>
                <CodeChip className="mt-3">{item.code}</CodeChip>
              </span>
            </SpotlightCard>
          ))}
        </div>

        {/* RBAC matrix */}
        <div className="mt-10 overflow-hidden rounded-xl border border-border">
          <table className="w-full caption-bottom text-sm">
            <caption className="sr-only">URL-level authorization rules</caption>
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {['Path', 'Rule', 'Accepted roles'].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="h-10 px-4 text-left align-middle text-xs font-medium uppercase tracking-wide text-muted-foreground"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {RBAC_MATRIX.map((row) => (
                <tr key={row.path} className="border-b border-border last:border-b-0">
                  <th
                    scope="row"
                    className="px-4 py-3 text-left align-middle font-mono text-xs font-normal"
                  >
                    {row.path}
                  </th>
                  <td className="px-4 py-3 align-middle font-mono text-xs text-muted-foreground">
                    {row.rule}
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <Badge variant={row.roles === 'PUBLIC' ? 'muted' : 'outline'}>{row.roles}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* realtime handshake */}
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/40 px-5 py-4">
          <span className="font-mono text-xs text-foreground">ws://host/ws/notifications?token=&lt;jwt&gt;</span>
          <Badge variant="success">handshake auth</Badge>
          <span className="text-xs text-muted-foreground">30s server ping</span>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------ operations */

export function OperationsSection() {
  return (
    <Section id="operations" surface labelledBy="operations-heading">
      <SectionHeading
        headingId="operations-heading"
        eyebrow="Operations"
        title="Built to be run at 3am"
        description="Probes, migrations, retries, alerting and rollback are part of the product, not an afterthought bolted on before launch."
      />

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {OPERATIONS_ITEMS.map((item) => (
          <SpotlightCard
            as="article"
            key={item.title}
            className="rounded-lg border border-border bg-card p-6 shadow-sm"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <item.icon className="size-[1.125rem]" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-base font-semibold tracking-tight text-balance">{item.title}</h3>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{item.body}</p>
            <CodeChip className="mt-5">{item.code}</CodeChip>
          </SpotlightCard>
        ))}
      </div>

      {/* telemetry table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full caption-bottom text-sm">
          <caption className="px-4 py-3 text-left text-pretty text-xs text-muted-foreground">
            Metric names exactly as exposed on /actuator/prometheus
          </caption>
          <thead>
            <tr className="border-y border-border bg-muted/40">
              {['Metric', 'Labels'].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="h-10 px-4 text-left align-middle text-xs font-medium uppercase tracking-wide text-muted-foreground"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TELEMETRY.map((row) => (
              <tr key={row.metric} className="border-b border-border last:border-b-0">
                <th
                  scope="row"
                  className="px-4 py-2.5 text-left align-middle font-mono text-xs font-normal text-foreground"
                >
                  {row.metric}
                </th>
                <td className="px-4 py-2.5 align-middle font-mono text-xs text-muted-foreground">
                  {row.labels}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------- api */

type ApiGroupId = (typeof API_GROUPS)[number]['id'];

export function ApiSection() {
  const [groupId, setGroupId] = useState<ApiGroupId>(API_GROUPS[0]?.id ?? 'auth');
  const group = API_GROUPS.find((item) => item.id === groupId) ?? API_GROUPS[0];

  const groupOptions = useMemo(
    () => API_GROUPS.map((item) => ({ value: item.id, label: item.label })),
    [],
  );

  return (
    <Section id="api" labelledBy="api-heading">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div className="min-w-0">
          <SectionHeading
            headingId="api-heading"
            eyebrow="API"
            title="Every endpoint in this repository"
            description="Bearer auth works directly in Swagger UI. Pick a group to see the verbs, paths and roles that guard it — nothing listed here is aspirational."
          />
          <ul className="mt-8 flex flex-wrap gap-2">
            {['/swagger-ui.html', '/v3/api-docs', '/actuator/health', '/actuator/prometheus'].map(
              (path) => (
                <li key={path}>
                  <Badge variant="outline" className="font-mono">
                    {path}
                  </Badge>
                </li>
              ),
            )}
          </ul>

          {/* WS frames */}
          <div className="mt-8">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              WebSocket frames
            </h3>
            <ul className="mt-3 flex flex-col gap-2">
              {WS_FRAMES.map((frame) => (
                <li
                  key={frame.type}
                  className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-border bg-muted/40 px-3 py-2"
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-medium text-foreground">
                      {frame.type}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{frame.direction}</span>
                  </span>
                  <span className="truncate font-mono text-[10px] text-muted-foreground">
                    {frame.shape}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* endpoint explorer */}
        <div className="min-w-0">
          <RadioFilter
            label="API group"
            size="md"
            options={groupOptions}
            value={group?.id ?? 'auth'}
            onChange={(value) => setGroupId(value as ApiGroupId)}
          />

          <p className="mt-4 text-pretty text-sm text-muted-foreground">{group?.summary}</p>

          <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
            <div className="flex items-center gap-3 border-b border-border bg-muted/50 px-4 py-3">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
                <span className="size-2.5 rounded-full bg-border" />
              </span>
              <span className="min-w-0 truncate font-mono text-[11px] text-muted-foreground">
                {group?.label}
              </span>
              <Badge variant="outline" className="ml-auto shrink-0 font-mono">
                {group?.endpoints.length} routes
              </Badge>
            </div>

            <ul className="divide-y divide-border">
              {group?.endpoints.map((endpoint) => (
                <li
                  key={`${endpoint.verb}-${endpoint.path}`}
                  className="flex min-w-0 flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-3"
                >
                  <span
                    className={cn(
                      'shrink-0 font-mono text-[10px] font-semibold uppercase',
                      endpoint.verb === 'GET' && 'text-success-text',
                      endpoint.verb === 'POST' && 'text-primary',
                      (endpoint.verb === 'PUT' || endpoint.verb === 'PATCH') && 'text-warning-text',
                      endpoint.verb === 'DELETE' && 'text-destructive',
                      endpoint.verb === 'WS' && 'text-muted-foreground',
                    )}
                  >
                    {endpoint.verb}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                    {endpoint.path}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {endpoint.access}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------- cta */

export function CtaBand() {
  return (
    <section className="relative isolate overflow-hidden border-t border-border" data-reveal>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_120%_at_50%_0%,color-mix(in_oklab,var(--color-primary)_14%,transparent),transparent_70%)]"
      />
      <Container className="py-24 text-center sm:py-32">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
          One Docker Compose stack
        </span>

        <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
          Publish an event. Watch it land.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
          Postgres, Redis, Kafka and the API come up together. Create an account, send a message
          to a topic, and watch it fan out through the channels you have enabled.
        </p>

        {/* quickstart */}
        <div className="mx-auto mt-10 max-w-2xl overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm">
          {QUICKSTART.map((line) => (
            <div
              key={line.command}
              className="flex min-w-0 flex-col gap-1 border-b border-border px-4 py-3 last:border-b-0 sm:flex-row sm:items-center sm:gap-4"
            >
              <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-foreground">
                <span aria-hidden="true" className="mr-2 select-none text-primary">
                  $
                </span>
                {line.command}
              </code>
              <span className="shrink-0 text-[11px] text-muted-foreground">{line.note}</span>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="h-12 px-7 text-[0.9375rem]">
            <Link to="/register">
              Create your account
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-12 px-7 text-[0.9375rem]">
            <Link to="/login">Sign in</Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="h-12 px-7 text-[0.9375rem]">
            <Link to="/status">System status</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}

/* ----------------------------------------------------------------- footer */

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '#pipeline', label: 'How it works' },
      { href: '#routing', label: 'Routing matrix' },
      { href: '#attention', label: 'Attention controls' },
      { href: '#api', label: 'API reference' },
    ],
  },
  {
    title: 'Operations',
    links: [
      { href: '#security', label: 'Security & RBAC' },
      { href: '#operations', label: 'Health & retries' },
      { href: '/actuator/health', label: 'Liveness' },
      { href: '/actuator/prometheus', label: 'Metrics' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <Container className="py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandMark className="size-8 shrink-0 rounded-[9px]" />
              <span className="text-[0.9375rem] font-semibold tracking-tight">Notify</span>
            </div>
            <p className="mt-4 max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">
              A multi-channel notification platform: Kafka event ingestion, preference-aware
              routing, digests, quiet hours, realtime WebSocket delivery and full observability.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-success animate-pulse-subtle" />
              Every system described on this page is implemented
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="rounded text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Built with Spring Boot, Kafka, PostgreSQL, Redis and React.</p>
          <Mono className="tabular">JWT · RBAC · Flyway · Prometheus</Mono>
        </div>
      </Container>
    </footer>
  );
}