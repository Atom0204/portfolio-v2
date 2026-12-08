interface RouteWaveCurtainProps {
  active: boolean;
  label: string;
}

const WAVE_COLUMNS = 22;

/**
 * Full-screen dark halftone sine-wave transition overlay (transform + opacity only)
 * triggered when navigating between Portfolio, Standalone Proof Section, and Ops Console.
 */
export function RouteWaveCurtain({ active, label }: RouteWaveCurtainProps) {
  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="route-curtain-panel pointer-events-none fixed inset-0 z-[100] flex flex-col justify-center bg-[#0F0F0F] px-6 text-[#FAFAF8] sm:px-12"
    >
      <div className="mx-auto w-full max-w-[1380px]">
        <p className="route-curtain-title font-display text-[clamp(2.25rem,6vw,5rem)] font-bold tracking-[-0.04em] text-[#FAFAF8]">
          {label}
        </p>

        {/* Animated multi-row halftone sine-wave ribbon */}
        <div className="mt-6 flex items-center justify-between gap-1.5 sm:gap-2.5">
          {Array.from({ length: WAVE_COLUMNS }).map((_, colIdx) => (
            <div key={colIdx} className="flex flex-col items-center gap-1.5">
              {[0, 1, 2].map((rowIdx) => (
                <span
                  key={rowIdx}
                  className="halftone-wave-dot block rounded-full bg-[#FAFAF8]"
                  style={{
                    width: rowIdx === 1 ? '8px' : '5px',
                    height: rowIdx === 1 ? '8px' : '5px',
                    animationDelay: `${colIdx * 42 + rowIdx * 70}ms`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
