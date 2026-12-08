import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, FileText, Mail } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ContactWaveCanvas } from './ContactWaveCanvas';

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
      <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.46c.52.1.71-.22.71-.5v-1.78c-2.9.63-3.51-1.23-3.51-1.23-.47-1.2-1.16-1.52-1.16-1.52-.95-.65.07-.64.07-.64 1.05.08 1.6 1.08 1.6 1.08.93 1.6 2.45 1.14 3.05.87.09-.68.36-1.14.66-1.4-2.31-.26-4.74-1.16-4.74-5.14 0-1.14.41-2.07 1.08-2.8-.11-.27-.47-1.33.1-2.77 0 0 .88-.28 2.88 1.07a10.02 10.02 0 0 1 5.24 0c2-1.35 2.88-1.07 2.88-1.07.57 1.44.21 2.5.1 2.77.67.73 1.08 1.66 1.08 2.8 0 3.99-2.43 4.88-4.75 5.13.37.32.71.95.71 1.92v2.84c0 .28.19.6.72.5A10.5 10.5 0 0 0 12 1.5Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
      <path d="M4.98 3.5a2.18 2.18 0 1 1 0 4.36 2.18 2.18 0 0 1 0-4.36ZM3.1 9.5h3.76v11H3.1v-11Zm6.05 0h3.6v1.5h.05c.5-.95 1.73-1.95 3.56-1.95 3.81 0 4.51 2.5 4.51 5.76v5.69h-3.75v-5.04c0-1.2-.02-2.75-1.68-2.75-1.68 0-1.94 1.31-1.94 2.66v5.13H9.15v-11Z" />
    </svg>
  );
}

gsap.registerPlugin(ScrollTrigger);

interface ContactSectionProps {
  onSwitchView?: (mode: 'section' | 'app') => void;
}

export function ContactSection({ onSwitchView }: ContactSectionProps) {
  const { profile, contact } = PORTFOLIO_DATA;
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    const ctx = gsap.context(() => {
      const items = root.querySelectorAll('.contact-rise');
      if (items.length) {
        gsap.fromTo(
          items,
          { y: isMobile ? 14 : 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: isMobile ? 0.5 : 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: root,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      const wordmark = root.querySelector('.footer-giant-wordmark');
      if (wordmark) {
        gsap.fromTo(
          wordmark,
          { yPercent: 68, opacity: 0.15 },
          {
            yPercent: 0,
            opacity: 1,
            duration: isMobile ? 0.6 : 0.85,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: wordmark,
              start: 'top 95%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleSayHello = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = profile.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
    }

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2600);
  };

  return (
    <footer
      id="contact"
      ref={sectionRef}
      className="contact-band bg-[#0F0F0F] pt-14 pb-10 text-[#FAFAF8] sm:pt-20 sm:pb-12 lg:pt-24 lg:pb-14"
    >
      {/* Top Row: Left Eyebrow + Centered Editorial Headline */}
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="contact-rise flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono-label text-[11px] font-medium tracking-[0.16em] text-[#B8B8B2]">
            CONTACT ME
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-[#FAFAF8]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--color-accent)' }}
            />
            {profile.availabilityLabel}
          </span>
        </div>

        <div className="contact-rise mx-auto mt-10 max-w-2xl text-center sm:mt-12">
          <h2 className="font-display text-[clamp(1.75rem,3.6vw,3.1rem)] font-medium leading-[1.12] tracking-[-0.03em] text-[#FAFAF8]">
            Open to SWE internships
            <br />
            and full-stack collaborations.
            <br />
            Just say &lsquo;Hello, let&rsquo;s build&hellip;&rsquo;
          </h2>
        </div>
      </div>

      {/* Interactive Variable-Amplitude Dot Sine Wave + Centered "Say hello" Pill */}
      <div className="relative mt-10 sm:mt-14">
        <ContactWaveCanvas />

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <button
            type="button"
            onClick={handleSayHello}
            className={`group pointer-events-auto inline-flex cursor-pointer items-center gap-4 rounded-full py-2 pr-2 pl-7 text-base font-medium shadow-[0_22px_50px_rgba(0,0,0,0.6)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 sm:py-2.5 sm:pr-2.5 sm:pl-8 sm:text-lg ${
              copied
                ? 'bg-[#227945] text-[#FAFAF8]'
                : 'bg-[#FAFAF8] text-[#0F0F0F] hover:bg-[#EFEEEA]'
            }`}
          >
            <span>{copied ? 'Email copied' : 'Say hello'}</span>
            <span
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11 ${
                copied ? 'bg-[#0F0F0F] text-[#FAFAF8]' : 'bg-[#0F0F0F] text-[#FAFAF8]'
              }`}
              aria-hidden="true"
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              )}
            </span>
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? `Copied ${profile.email} to clipboard.` : ''}
          </span>
        </div>
      </div>

      {/* Bottom Links & Giant Rising Footer Wordmark */}
      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="contact-rise mt-10 flex flex-col justify-between gap-6 border-t border-white/15 pt-7 sm:mt-12 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2.5">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#FAFAF8] transition-colors hover:border-white/35 hover:bg-white/10"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{profile.email}</span>
            </a>

            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#FAFAF8] transition-colors hover:border-white/35 hover:bg-white/10"
            >
              <GitHubIcon />
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </a>

            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#FAFAF8] transition-colors hover:border-white/35 hover:bg-white/10"
            >
              <LinkedInIcon />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </a>

            <a
              href={profile.resumeUrl}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#FAFAF8] transition-colors hover:border-white/35 hover:bg-white/10"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Experience &amp; Proof</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </a>

            <a
              href="?view=section"
              onClick={(e) => {
                if (onSwitchView) {
                  e.preventDefault();
                  onSwitchView('section');
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#FAFAF8] transition-colors hover:border-white/35 hover:bg-white/10"
            >
              <span>Standalone Section</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </a>

            <a
              href="?view=app"
              onClick={(e) => {
                if (onSwitchView) {
                  e.preventDefault();
                  onSwitchView('app');
                }
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#FAFAF8] transition-colors hover:border-white/35 hover:bg-white/10"
            >
              <span>Ops Console Screen</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-col gap-1 sm:text-right">
            <p className="text-xs font-medium text-[#FAFAF8]">{profile.name}</p>
            <p className="font-mono-label text-[11px] text-[#B8B8B2]">
              {contact.footerNote}
            </p>
          </div>
        </div>

        <div className="mt-10 overflow-hidden border-t border-white/10 pt-6 sm:mt-14 sm:pt-8">
          <p
            aria-hidden="true"
            className="footer-giant-wordmark font-display select-none text-center text-[clamp(3.2rem,14vw,12rem)] font-bold leading-[0.84] tracking-[-0.055em] text-[#FAFAF8]"
          >
            {profile.brand}
          </p>
        </div>
      </div>
    </footer>
  );
}
