import {
  Activity,
  AtSign,
  Bell,
  Braces,
  Database,
  Fingerprint,
  Gauge,
  GitBranch,
  Heart,
  KeyRound,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  Radio,
  RefreshCw,
  Repeat,
  ServerCog,
  ShieldCheck,
  Smartphone,
  Truck,
  Webhook,
  Workflow,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Every string on the landing page lives here so the page component stays presentational
 * and the copy can be reviewed in one place.
 *
 * Content rule (spec §10): nothing is invented. No customer names, no uptime
 * percentages, no "trusted by" logos, no volume numbers that are not in this repository.
 * The event types and channel routes below are transcribed from
 * `application/.../template/EventChannelRouting.java`, the topic list from
 * `infrastructure/.../kafka/KafkaTopics.java`, the required attributes from
 * `application/.../validation/EventMessageValidator.java` and the provider strategies from
 * `infrastructure/.../provider/`. Where a value is illustrative rather than literal (the
 * sample event payload) the UI labels it as a sample.
 */

export interface NavItem {
  href: string;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: '#pipeline', label: 'Pipeline' },
  { href: '#attention', label: 'Attention' },
  { href: '#routing', label: 'Routing' },
  { href: '#security', label: 'Security' },
  { href: '#operations', label: 'Operations' },
  { href: '#api', label: 'API' },
];

export interface Stat {
  value: string;
  label: string;
  detail: string;
}

/**
 * The four headline numbers, each paired with the code that produces it so the claim is
 * traceable rather than decorative.
 */
export const STATS: Stat[] = [
  {
    value: '8',
    label: 'Kafka event topics',
    detail: 'One topic and one listener each, all sharing a single delivery path.',
  },
  {
    value: '5',
    label: 'Delivery channels',
    detail: 'Email, SMS, push, persisted in-app and live WebSocket.',
  },
  {
    value: '4',
    label: 'Stages per event',
    detail: 'Ingest, validate, route, deliver — each independently observable.',
  },
  {
    value: '3',
    label: 'Enforced roles',
    detail: 'USER, ADMIN and SERVICE, checked server-side on every request.',
  },
];

export interface ChannelMeta {
  id: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP' | 'WEBSOCKET';
  label: string;
  provider: string;
  /** The concrete strategy class the channel dispatches to. */
  impl: string;
  icon: LucideIcon;
}

export const CHANNELS: ChannelMeta[] = [
  {
    id: 'EMAIL',
    label: 'Email',
    provider: 'AWS SES',
    impl: 'SesEmailProvider',
    icon: Mail,
  },
  {
    id: 'SMS',
    label: 'SMS',
    provider: 'Twilio',
    impl: 'TwilioSmsProvider',
    icon: MessageSquare,
  },
  {
    id: 'PUSH',
    label: 'Push',
    provider: 'FCM',
    impl: 'FcmPushProvider',
    icon: Smartphone,
  },
  {
    id: 'IN_APP',
    label: 'In-app',
    provider: 'PostgreSQL',
    impl: 'InAppNotificationProvider',
    icon: Bell,
  },
  {
    id: 'WEBSOCKET',
    label: 'Live',
    provider: 'Redis Pub/Sub',
    impl: 'WebSocketNotificationProvider',
    icon: Webhook,
  },
];

/** Transcribed from EventChannelRouting — the static event → channel fan-out table. */
export interface RouteEntry {
  event: string;
  /** Literal topic string from `KafkaTopics`. */
  topic: string;
  description: string;
  icon: LucideIcon;
  channels: ChannelMeta['id'][];
  /**
   * Illustrative payload shape. The attribute keys are the real required attributes from
   * `EventMessageValidator`; the values are sample data, which is why the inspector labels
   * this a sample rather than a captured message.
   */
  sample: string;
}

export const ROUTES: RouteEntry[] = [
  {
    event: 'OrderPlaced',
    topic: 'events.order.placed',
    description: 'Checkout completes',
    icon: Layers,
    channels: ['EMAIL', 'PUSH', 'IN_APP'],
    sample:
      '{\n  "eventId": "0f3a91c2-8d47-4e1b-9c05-7a2e6b1d4f38",\n  "eventType": "ORDER_PLACED",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "orderId": "#A4821",\n    "amount": "128.00"\n  }\n}',
  },
  {
    event: 'OrderDelivered',
    topic: 'events.order.delivered',
    description: 'Courier hands the parcel over',
    icon: Truck,
    channels: ['PUSH', 'IN_APP', 'SMS'],
    sample:
      '{\n  "eventId": "5b7e2d10-4c93-4a6f-b8d1-9e0f1a2b3c4d",\n  "eventType": "ORDER_DELIVERED",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "orderId": "#A4821"\n  }\n}',
  },
  {
    event: 'PaymentSuccess',
    topic: 'events.payment.success',
    description: 'Funds captured',
    icon: Gauge,
    channels: ['EMAIL', 'IN_APP'],
    sample:
      '{\n  "eventId": "c4d5e6f7-a8b9-4c0d-1e2f-3a4b5c6d7e8f",\n  "eventType": "PAYMENT_SUCCESS",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "orderId": "#A4821",\n    "amount": "128.00"\n  }\n}',
  },
  {
    event: 'CommentAdded',
    topic: 'events.social.comment-added',
    description: 'Somebody replies to your thread',
    icon: MessageCircle,
    channels: ['PUSH', 'IN_APP', 'WEBSOCKET'],
    sample:
      '{\n  "eventId": "9e8d7c6b-5a4f-4390-8271-6e5d4c3b2a19",\n  "eventType": "COMMENT_ADDED",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "actorName": "Priya",\n    "commentText": "Rolled the canary — p95 held."\n  }\n}',
  },
  {
    event: 'LikeReceived',
    topic: 'events.social.like-received',
    description: 'Low-signal social acknowledgement',
    icon: Heart,
    channels: ['IN_APP', 'WEBSOCKET'],
    sample:
      '{\n  "eventId": "2a1b0c9d-8e7f-4a6b-9c5d-4e3f2a1b0c9d",\n  "eventType": "LIKE_RECEIVED",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "actorName": "Priya"\n  }\n}',
  },
  {
    event: 'Mentioned',
    topic: 'events.social.mentioned',
    description: 'You are named in a thread',
    icon: AtSign,
    channels: ['PUSH', 'IN_APP', 'WEBSOCKET'],
    sample:
      '{\n  "eventId": "7f6e5d4c-3b2a-4190-8273-6e5d4c3b2a10",\n  "eventType": "MENTIONED",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "actorName": "Priya"\n  }\n}',
  },
  {
    event: 'PasswordReset',
    topic: 'events.auth.password-reset',
    description: 'Account recovery requested',
    icon: Lock,
    channels: ['EMAIL', 'SMS'],
    sample:
      '{\n  "eventId": "d4c3b2a1-9087-4f6e-8d5c-4b3a2b1c0d9e",\n  "eventType": "PASSWORD_RESET",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "resetLink": "https://notify.local/reset/8f2c…"\n  }\n}',
  },
  {
    event: 'OTPGenerated',
    topic: 'events.auth.otp-generated',
    description: 'One-time code issued',
    icon: Zap,
    channels: ['SMS', 'EMAIL'],
    sample:
      '{\n  "eventId": "b2a1c0d9-8e7f-4a6b-9c5d-4e3f2a1b0c8d",\n  "eventType": "OTP_GENERATED",\n  "userId": "3f1c2b4a-5d6e-4f70-8a91-b2c3d4e5f607",\n  "attributes": {\n    "otp": "418902"\n  }\n}',
  },
];

export interface Stage {
  step: string;
  title: string;
  body: string;
  icon: LucideIcon;
  code: string;
  /** Verified invariants the stage holds, so the claim is checkable. */
  invariants: string[];
  /** What this stage does when the happy path is not available. */
  failure: string;
  /** The real classes that define the stage boundary. */
  ports: string[];
}

export const PIPELINE_STAGES: Stage[] = [
  {
    step: '01',
    title: 'Ingest',
    body: 'Each business event type has its own topic and listener, but every listener delegates to the same handler — so fan-out logic is written once, not eight times.',
    icon: Radio,
    code: 'NotificationEventConsumer',
    invariants: [
      'One topic and one listener per event type, all in group notification-platform-events',
      'All eight listeners delegate to ProcessIncomingEventUseCase',
      'Duplicate offsets are absorbed by a computed idempotency key',
    ],
    failure:
      'A redelivered offset finds its idempotency key already persisted, so the retry is a no-op instead of a second notification.',
    ports: ['KafkaTopics', 'NotificationEventConsumer'],
  },
  {
    step: '02',
    title: 'Validate',
    body: 'Schema validation runs before anything is persisted. A malformed payload is quarantined with a reason instead of half-writing rows.',
    icon: ShieldCheck,
    code: 'EventMessageValidator',
    invariants: [
      'Required attributes are enforced per event type',
      'userId must parse as a UUID',
      'occurredAt more than five minutes ahead of the clock is rejected',
    ],
    failure:
      'Invalid payloads are published to events.poison-pill with a per-topic counter, so no partial row is ever committed.',
    ports: ['EventMessageValidator', 'events.poison-pill'],
  },
  {
    step: '03',
    title: 'Route',
    body: 'A static routing table maps the event type to its channels, then per-user intent, channel toggles and quiet hours filter that fan-out per recipient.',
    icon: Workflow,
    code: 'EventChannelRouting',
    invariants: [
      'The table is the ceiling; preferences decide the actual fan-out',
      'intent (ALL / MENTIONS / MUTE) gates whether an event notifies at all',
      'Over-budget pushes are deferred to SCHEDULED, never dropped',
    ],
    failure:
      'Channel toggles, quiet hours, caps and digest batching each remove or defer a delivery without losing the event.',
    ports: ['EventChannelRouting', 'DeliveryPolicy', 'FrequencyCapPolicy'],
  },
  {
    step: '04',
    title: 'Deliver',
    body: 'Notification rows are written transactionally and provider I/O is handed off, so a slow provider never blocks a Kafka consumer heartbeat.',
    icon: Gauge,
    code: 'DeliverNotificationUseCase',
    invariants: [
      'Each channel dispatches through its own NotificationProvider strategy',
      'A breaker opens per channel after consecutive retryable failures',
      'Redis Pub/Sub fans live frames out to whichever pod holds the socket',
    ],
    failure:
      'Transient failures back off into notification.retry-30s/-5m/-30m; permanent ones land in notification.dlq and fire the alerting webhook.',
    ports: ['DeliverNotificationUseCase', 'ProviderCircuitBreaker', 'BackoffCalculator'],
  },
];

export interface BentoItem {
  title: string;
  body: string;
  icon: LucideIcon;
  /** Class reference shown as a mono chip so the claim stays traceable. */
  code: string;
  /** `feature` spans a wide tile in the bento grid. */
  span?: 'feature';
}

/** All six behaviours are implemented; the class reference is on each card. */
export const ATTENTION_ITEMS: BentoItem[] = [
  {
    title: 'Intent and delivery are separate decisions',
    body: 'Intent — all, mentions or muted — decides whether an event reaches you at all. Channel toggles, the push master switch and quiet hours decide how it arrives. One rarely has to be right for the other to be.',
    icon: Workflow,
    code: 'NotificationIntent',
    span: 'feature',
  },
  {
    title: 'Frequency caps defer, never discard',
    body: 'Per-event push budgets cap daily volume and minimum spacing. Over-budget pushes are deferred to SCHEDULED and flushed later — no other channel is capped.',
    icon: Repeat,
    code: 'FrequencyCapPolicy',
  },
  {
    title: 'Digest batching',
    body: 'Opted-in low-value email is batched per user and flushed as a single grouped message on a cron. An empty digest never sends.',
    icon: Layers,
    code: 'DigestFlushUseCase',
  },
  {
    title: 'Quiet hours and one master push switch',
    body: 'A window holds non-urgent channels until you are back, while a single toggle mutes every push notification without touching email or SMS routing.',
    icon: Bell,
    code: 'DeliveryPolicy',
  },
  {
    title: 'Gradual template rollout',
    body: 'A new template version serves a percentage of users through a stable per-user hash, so copy changes ramp instead of cutting over at once.',
    icon: GitBranch,
    code: 'TemplateRolloutSelector',
  },
  {
    title: 'Idempotent processing',
    body: 'Every delivery carries a computed idempotency key, so a duplicate Kafka offset cannot turn into a duplicate notification.',
    icon: Fingerprint,
    code: 'NotificationRepository',
  },
];

/** Retention is an attention mechanism too: an inbox nobody reads is not the point. */
export const RETENTION_ITEM = {
  title: 'Retention, not accumulation',
  body: 'A nightly job hard-deletes notification rows past the configured retention window, defaulting to 90 days.',
  icon: Database,
  code: 'NotificationRetentionJob',
} as const;

export interface ControlItem {
  title: string;
  body: string;
  icon: LucideIcon;
  code: string;
}

export const SECURITY_ITEMS: ControlItem[] = [
  {
    title: 'JWT + RBAC',
    body: 'BCrypt-12 password hashing and short-lived signed tokens. Roles are enforced at both the URL and the method level, so hiding a menu item is a usability decision and never the control.',
    icon: KeyRound,
    code: 'SecurityConfig',
  },
  {
    title: 'Authenticated WebSocket upgrade',
    body: 'Realtime connections authenticate during the handshake itself rather than trusting the HTTP layer, so an unauthenticated socket never receives a frame.',
    icon: Fingerprint,
    code: 'WebSocketAuthInterceptor',
  },
  {
    title: 'Secrets enforced at boot',
    body: 'Production refuses to start with a placeholder or short JWT secret. A misconfigured deploy fails loudly instead of running insecurely.',
    icon: Lock,
    code: 'Spring Security',
  },
  {
    title: 'Rate limits that fail open',
    body: 'Fixed-window Redis limits on hot paths return 429 with Retry-After. If Redis is unavailable the limiter steps aside rather than taking the API down.',
    icon: ShieldCheck,
    code: 'RateLimitFilter',
  },
];

/** URL-level rules transcribed from `SecurityConfig`. */
export interface RbacRow {
  path: string;
  rule: string;
  roles: 'PUBLIC' | 'USER' | 'ADMIN' | 'SERVICE';
}

export const RBAC_MATRIX: RbacRow[] = [
  { path: '/api/v1/auth/**', rule: 'permitAll', roles: 'PUBLIC' },
  { path: '/health · /health/live · /health/ready', rule: 'permitAll', roles: 'PUBLIC' },
  { path: '/actuator/health · /actuator/prometheus', rule: 'permitAll', roles: 'PUBLIC' },
  { path: '/api/v1/admin/** (POST)', rule: 'hasRole', roles: 'ADMIN' },
  { path: '/api/v1/admin/** (read)', rule: 'hasAnyRole', roles: 'ADMIN' },
  { path: '/api/v1/internal/**', rule: 'hasAnyRole', roles: 'SERVICE' },
  { path: '/ws/**', rule: 'permitAll + handshake token', roles: 'PUBLIC' },
];

/** Typed frames emitted by `NotificationWebSocketHandler`. */
export const WS_FRAMES: { type: string; direction: 'server → client' | 'client → server'; shape: string }[] = [
  {
    type: 'notification',
    direction: 'server → client',
    shape: '{ "type": "notification", "notificationId": "…", "subject": "…", "body": "…" }',
  },
  { type: 'unread_count', direction: 'server → client', shape: '{ "type": "unread_count", "count": 7 }' },
  { type: 'connected', direction: 'server → client', shape: '{ "type": "connected", "userId": "…" }' },
  { type: 'ping', direction: 'client → server', shape: '{ "type": "ping" }' },
  { type: 'pong', direction: 'server → client', shape: '{ "type": "pong" }' },
];

export const OPERATIONS_ITEMS: ControlItem[] = [
  {
    title: 'Metrics that answer real questions',
    body: 'Dispatched totals by channel and status, delivery latency, live socket count, consumer lag, digest backlog and circuit-breaker trips.',
    icon: Activity,
    code: '/actuator/prometheus',
  },
  {
    title: 'Bounded retries and a DLQ',
    body: 'Transient failures back off exponentially into time-bucketed retry topics. Exhausted or permanent failures land in a dead-letter topic with webhook alerting.',
    icon: RefreshCw,
    code: 'BackoffCalculator',
  },
  {
    title: 'Provider circuit breakers',
    body: 'Per-channel breakers open after repeated retryable failures, so a throttling provider fails fast into the retry path instead of burning threads.',
    icon: ServerCog,
    code: 'ProviderCircuitBreaker',
  },
  {
    title: 'Versioned schema, health-gated deploys',
    body: 'Flyway owns the schema and Hibernate only validates it. Deploys wait for readiness, re-check migration state and roll back on failure.',
    icon: Database,
    code: 'Flyway migrations',
  },
  {
    title: 'Gradual template rollout',
    body: 'A new template version serves a percentage of users through a stable per-user hash, so copy changes ramp instead of cutting over at once.',
    icon: GitBranch,
    code: 'TemplateRolloutSelector',
  },
  {
    title: 'Delay queue alternative',
    body: 'A Redis sorted-set delay queue is available where a topic-backed bucket does not fit the retention or ordering requirement.',
    icon: Braces,
    code: 'RedisRetryDelayQueue',
  },
];

/** Metric names exactly as exposed on `/actuator/prometheus`. */
export const TELEMETRY: { metric: string; labels: string }[] = [
  { metric: 'notifications.dispatched.total', labels: 'channel, eventType, status' },
  { metric: 'notification.delivery.latency', labels: 'channel' },
  { metric: 'websocket.sessions.active', labels: '—' },
  { metric: 'kafka.events.consumed.total', labels: 'eventType' },
  { metric: 'notifications.retry.scheduled.total', labels: 'bucket' },
  { metric: 'notifications.dlq.total', labels: 'reason' },
  { metric: 'kafka.events.poison-pill.total', labels: 'topic' },
  { metric: 'kafka.consumer.lag', labels: 'group' },
  { metric: 'provider.circuit-breaker.opens.total', labels: 'channel' },
  { metric: 'template.rollout.diverted.total', labels: 'template, version' },
];

/** The seven API groups, with the real verbs and paths from the controllers. */
export interface Endpoint {
  verb: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'WS';
  path: string;
  access: string;
}

export interface ApiGroup {
  id: string;
  label: string;
  summary: string;
  endpoints: Endpoint[];
}

export const API_GROUPS: ApiGroup[] = [
  {
    id: 'auth',
    label: 'Auth',
    summary: 'Register and exchange credentials for a bearer token.',
    endpoints: [
      { verb: 'POST', path: '/api/v1/auth/register', access: 'public' },
      { verb: 'POST', path: '/api/v1/auth/login', access: 'public' },
    ],
  },
  {
    id: 'inbox',
    label: 'Inbox',
    summary: 'Cursor-paged notifications plus read, unread and delete transitions.',
    endpoints: [
      { verb: 'GET', path: '/api/v1/notifications?type=&since=&before=&page=&size=', access: 'USER' },
      { verb: 'GET', path: '/api/v1/notifications/unread-count', access: 'USER' },
      { verb: 'PATCH', path: '/api/v1/notifications/{id}/read', access: 'USER' },
      { verb: 'PATCH', path: '/api/v1/notifications/{id}/unread', access: 'USER' },
      { verb: 'PATCH', path: '/api/v1/notifications/read-all', access: 'USER' },
      { verb: 'DELETE', path: '/api/v1/notifications/{id}', access: 'USER' },
    ],
  },
  {
    id: 'preferences',
    label: 'Preferences',
    summary: 'Per event type: channels, intent, quiet hours, caps and digests.',
    endpoints: [
      { verb: 'GET', path: '/api/v1/preferences', access: 'USER' },
      { verb: 'PUT', path: '/api/v1/preferences/{eventType}/channel', access: 'USER' },
      { verb: 'PUT', path: '/api/v1/preferences/{eventType}/quiet-hours', access: 'USER' },
      { verb: 'PUT', path: '/api/v1/preferences/{eventType}/intent', access: 'USER' },
      { verb: 'PUT', path: '/api/v1/preferences/{eventType}/push', access: 'USER' },
      { verb: 'PUT', path: '/api/v1/preferences/{eventType}/frequency-caps', access: 'USER' },
      { verb: 'PUT', path: '/api/v1/preferences/{eventType}/digest', access: 'USER' },
      { verb: 'DELETE', path: '/api/v1/preferences/{eventType}', access: 'USER' },
    ],
  },
  {
    id: 'health',
    label: 'Health',
    summary: 'Liveness and readiness for orchestrators, plus raw metrics.',
    endpoints: [
      { verb: 'GET', path: '/health', access: 'public' },
      { verb: 'GET', path: '/health/live', access: 'public' },
      { verb: 'GET', path: '/health/ready', access: 'public' },
      { verb: 'GET', path: '/actuator/prometheus', access: 'public' },
    ],
  },
  {
    id: 'admin',
    label: 'Admin',
    summary: 'ROLE_ADMIN only: broadcast, metrics, sessions and template CRUD.',
    endpoints: [
      { verb: 'GET', path: '/api/v1/admin/stats', access: 'ADMIN' },
      { verb: 'POST', path: '/api/v1/admin/broadcast', access: 'ADMIN' },
      { verb: 'GET', path: '/api/v1/admin/delivery-metrics', access: 'ADMIN' },
      { verb: 'GET', path: '/api/v1/admin/active-sessions', access: 'ADMIN' },
    ],
  },
  {
    id: 'internal',
    label: 'Internal',
    summary: 'Service-to-service scheduling, admitted for SERVICE or ADMIN.',
    endpoints: [
      { verb: 'POST', path: '/api/v1/internal/notifications/schedule', access: 'SERVICE' },
    ],
  },
  {
    id: 'realtime',
    label: 'Realtime WebSocket',
    summary: 'One socket for the whole app, authenticated during the handshake.',
    endpoints: [
      { verb: 'WS', path: '/ws/notifications?token=<jwt>', access: 'handshake token' },
      ...WS_FRAMES.map((frame) => ({
        verb: 'WS' as const,
        path: frame.shape,
        access: frame.direction,
      })),
    ],
  },
];

export const TRUST_CHIPS = [
  { icon: Lock, label: 'JWT + RBAC' },
  { icon: Fingerprint, label: 'Handshake-authenticated realtime' },
  { icon: Activity, label: 'Prometheus metrics' },
];

/** Verifiable quickstart, straight from the README. */
export const QUICKSTART: { command: string; note: string }[] = [
  { command: 'docker compose up -d --build', note: 'postgres + redis + kafka + api + SPA' },
  { command: 'SPRING_PROFILES_ACTIVE=local ./gradlew :api:bootRun', note: 'mock providers, no cloud credentials' },
  { command: 'npm run dev', note: 'frontend on http://localhost:5173' },
];

export const HERO_ROWS: {
  subject: string;
  meta: string;
  channel: ChannelMeta['id'];
  time: string;
  unread?: boolean;
}[] = [
  {
    subject: 'Order placed · #A4821',
    meta: 'OrderPlaced → Email',
    channel: 'EMAIL',
    time: 'just now',
    unread: true,
  },
  {
    subject: 'Payment succeeded · $128.00',
    meta: 'PaymentSuccess → In-app',
    channel: 'IN_APP',
    time: '2m ago',
  },
  {
    subject: 'You were mentioned in #design',
    meta: 'Mentioned → Live',
    channel: 'WEBSOCKET',
    time: '6m ago',
    unread: true,
  },
  {
    subject: 'Order delivered · #A4821',
    meta: 'OrderDelivered → Push',
    channel: 'PUSH',
    time: '1h ago',
  },
  {
    subject: 'Your one-time code is 418 902',
    meta: 'OTPGenerated → SMS',
    channel: 'SMS',
    time: '3h ago',
  },
];