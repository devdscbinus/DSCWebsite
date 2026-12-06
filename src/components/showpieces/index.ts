// Showpiece registry: developer-built interactive components that an event's
// `showpiece` module can name (docs/CONTENT-MODEL.md, module 26). Add a component
// to this folder and register it here; an unregistered name fails the build.
import SampleShowpiece from './SampleShowpiece.astro';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- props come from CMS key/value pairs
type AnyComponent = (props: any) => any;

export const SHOWPIECES: Record<string, AnyComponent> = {
  SampleShowpiece,
};

export function showpieceFor(name: string, eventSlug: string): AnyComponent {
  const component = SHOWPIECES[name];
  if (!component) {
    throw new Error(
      `Event "${eventSlug}": showpiece "${name}" is not in src/components/showpieces/index.ts. ` +
        `Known: ${Object.keys(SHOWPIECES).join(', ') || 'none'}.`,
    );
  }
  return component;
}
