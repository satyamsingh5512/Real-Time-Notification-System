import { motionEnabled } from '@/animations/motion';
import { useLandingIntro } from '@/animations/landing';
import { Hero } from './Hero';
import { SiteHeader } from './SiteHeader';
import {
  ApiSection,
  AttentionSection,
  CtaBand,
  OperationsSection,
  PipelineSection,
  RoutingSection,
  SecuritySection,
  SiteFooter,
  StatsBand,
} from './sections';

/**
 * Landing page (spec §8, §35).
 *
 * Composition only — every band lives in its own module so the page can be read top to
 * bottom as an argument: here is the problem, here is the pipeline, here is the routing
 * table, here is how attention is protected, here is how it is secured and operated,
 * here is the API, here is the ask.
 *
 * Copy describes only what this repository implements. There are no customer logos,
 * uptime percentages or volume figures, because none of those are true.
 */
export function Landing() {
  const containerRef = useLandingIntro<HTMLDivElement>();

  return (
    <div ref={containerRef} className="min-h-dvh bg-background">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <SiteHeader />

      <main id="main-content">
        <Hero />
        <StatsBand />
        <PipelineSection />
        <RoutingSection />
        <AttentionSection />
        <SecuritySection />
        <OperationsSection />
        <ApiSection />
        <CtaBand />
      </main>

      <SiteFooter />

      <p className="sr-only" role="note">
        {motionEnabled()
          ? 'Animations are enabled.'
          : 'Reduced motion is enabled in your system settings.'}
      </p>
    </div>
  );
}