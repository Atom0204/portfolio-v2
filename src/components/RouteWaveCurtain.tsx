import { ContactWaveCanvas } from './ContactWaveCanvas';

interface RouteWaveCurtainProps {
  active: boolean;
  label: string;
}

/**
 * Full-screen dark radial blast transition overlay showing rising uppercase heading
 * and the exact variable-amplitude dot sine wave below it.
 */
export function RouteWaveCurtain({ active, label }: RouteWaveCurtainProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="route-curtain-panel pointer-events-none fixed inset-0 z-[100] flex flex-col justify-center bg-[#0F0F0F] text-[#FAFAF8]"
    >
      <div className="mx-auto w-full max-w-[1380px] px-6 sm:px-10">
        <p className="route-curtain-title font-display text-[clamp(2.6rem,7.2vw,6.2rem)] font-bold tracking-[-0.045em] text-[#FAFAF8]">
          {label.toUpperCase()}
        </p>
      </div>

      <div className="route-curtain-title mt-4 w-full sm:mt-6">
        <ContactWaveCanvas />
      </div>
    </div>
  );
}
