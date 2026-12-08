export type TechLogoKey =
  | 'typescript'
  | 'javascript'
  | 'react'
  | 'tailwind'
  | 'html5'
  | 'gsap'
  | 'nodejs'
  | 'fastapi'
  | 'flask'
  | 'php'
  | 'security'
  | 'python'
  | 'pytorch'
  | 'tensorflow'
  | 'opencv'
  | 'cpp'
  | 'mongodb'
  | 'postgresql'
  | 'mysql'
  | 'docker'
  | 'aws'
  | 'git'
  | 'linux';

interface TechLogoIconProps {
  logo: TechLogoKey;
  className?: string;
}

/**
 * Crisp self-contained vector logos for Shivam's tech stack (no external image failures).
 */
export function TechLogoIcon({ logo, className = 'h-7 w-7' }: TechLogoIconProps) {
  switch (logo) {
    case 'typescript':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="6" fill="#3178C6" />
          <text
            x="16"
            y="22.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13.5"
            fontWeight="800"
            fontFamily="Inter, system-ui, sans-serif"
          >
            TS
          </text>
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="2" y="2" width="28" height="28" rx="6" fill="#F7DF1E" />
          <text
            x="17"
            y="23"
            textAnchor="middle"
            fill="#0F0F0F"
            fontSize="13.5"
            fontWeight="800"
            fontFamily="Inter, system-ui, sans-serif"
          >
            JS
          </text>
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="2.6" fill="#087EA4" />
          <ellipse cx="16" cy="16" rx="12" ry="4.8" stroke="#087EA4" strokeWidth="1.7" />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.8"
            transform="rotate(60 16 16)"
            stroke="#087EA4"
            strokeWidth="1.7"
          />
          <ellipse
            cx="16"
            cy="16"
            rx="12"
            ry="4.8"
            transform="rotate(120 16 16)"
            stroke="#087EA4"
            strokeWidth="1.7"
          />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            fill="#0EA5E9"
            d="M16 7c-4.2 0-6.8 2.1-7.8 6.3 1.5-2.1 3.3-2.9 5.3-2.4 1.2.3 2 1.2 2.9 2.1 1.4 1.5 3.1 3.2 6.6 3.2 4.2 0 6.8-2.1 7.8-6.3-1.5 2.1-3.3 2.9-5.3 2.4-1.2-.3-2-1.2-2.9-2.1C21.2 8.7 19.5 7 16 7ZM8.2 16.5C4 16.5 1.4 18.6.4 22.8c1.5-2.1 3.3-2.9 5.3-2.4 1.2.3 2 1.2 2.9 2.1 1.4 1.5 3.1 3.2 6.6 3.2 4.2 0 6.8-2.1 7.8-6.3-1.5 2.1-3.3 2.9-5.3 2.4-1.2-.3-2-1.2-2.9-2.1-1.4-1.5-3.1-3.2-6.6-3.2Z"
          />
        </svg>
      );
    case 'html5':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#E34F26" d="M5 3h22l-2 22.5L16 29l-9-3.5L5 3Z" />
          <path fill="#FFFFFF" d="M10.5 9h11l-.4 3.5H14l.3 3h6.4l-.8 7.5-3.9 1.2-3.9-1.2-.3-3h3.2l.2 1.2 1 .3 1-.3.3-2.7H11.2L10.5 9Z" />
        </svg>
      );
    case 'gsap':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#0AE448" />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#0F0F0F"
            fontSize="9"
            fontWeight="800"
            fontFamily="JetBrains Mono, monospace"
          >
            GSAP
          </text>
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#339933" d="M16 2.5 28 9.5v13L16 29.5 4 22.5v-13L16 2.5Z" />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="10"
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            JS
          </text>
        </svg>
      );
    case 'fastapi':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="13.5" fill="#059669" />
          <path fill="#FFFFFF" d="M17.8 6.5 9.8 17.6h5.5l-1.1 7.9 8-11.1h-5.5l1.1-7.9Z" />
        </svg>
      );
    case 'flask':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M12.5 5h7m-5.5 0v7.2L7.2 23.6A2.5 2.5 0 0 0 9.4 27h13.2a2.5 2.5 0 0 0 2.2-3.4L18 12.2V5"
            stroke="#0F0F0F"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M9.6 20.5h12.8" stroke="#0F0F0F" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'php':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <ellipse cx="16" cy="16" rx="14" ry="9" fill="#777BB4" />
          <text
            x="16"
            y="19"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="800"
            fontStyle="italic"
            fontFamily="Inter, sans-serif"
          >
            php
          </text>
        </svg>
      );
    case 'security':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 3.5 26 7.5v7.5c0 6.4-4.2 11.4-10 13.5C10.2 26.4 6 21.4 6 15V7.5l10-4Z"
            fill="#0F0F0F"
          />
          <path
            d="m12 16 2.7 2.7 5.5-5.7"
            stroke="#2F9E5B"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'python':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            fill="#3776AB"
            d="M15.8 4c-5.4 0-5 2.3-5 2.3v2.5h5.2v.8H8.8S5 9.1 5 14.8c0 5.6 3.3 5.4 3.3 5.4h2v-2.6s-.1-3.3 3.2-3.3h5.4s3.1.1 3.1-3V6.9S22.4 4 15.8 4Zm-2.9 1.9a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z"
          />
          <path
            fill="#FFD43B"
            d="M16.2 28c5.4 0 5-2.3 5-2.3v-2.5H16v-.8h7.2s3.8.5 3.8-5.2c0-5.6-3.3-5.4-3.3-5.4h-2v2.6s.1 3.3-3.2 3.3h-5.4s-3.1-.1-3.1 3v4.4S9.6 28 16.2 28Zm2.9-1.9a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"
          />
        </svg>
      );
    case 'pytorch':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M22.2 9.8a8.8 8.8 0 1 1-12.4 0L16 3.5v4.2"
            stroke="#EE4C2C"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="19.5" cy="9.5" r="1.8" fill="#EE4C2C" />
        </svg>
      );
    case 'tensorflow':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#FF6F00" d="M16 3.5 5 9.8v6.2l5-2.9v12.4l4.5 2.6V10.6l7.5 4.3v-4.8L16 3.5Z" />
          <path fill="#FFA000" d="M17.5 14.9v13.2l4.5-2.6V19l3.5 2v-4.5l-3.5-2v-3.8l-4.5 2.6v1.6Z" />
        </svg>
      );
    case 'opencv':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="9.5" r="4.6" stroke="#EB3B3B" strokeWidth="2.5" />
          <circle cx="9.8" cy="21" r="4.6" stroke="#2F9E5B" strokeWidth="2.5" />
          <circle cx="22.2" cy="21" r="4.6" stroke="#2563EB" strokeWidth="2.5" />
        </svg>
      );
    case 'cpp':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path fill="#00599C" d="M16 2.5 28 9.5v13L16 29.5 4 22.5v-13L16 2.5Z" />
          <text
            x="16"
            y="19.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="10.5"
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            C++
          </text>
        </svg>
      );
    case 'mongodb':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            fill="#13AA52"
            d="M16 3.5c2.2 3.5 5.8 7 5.8 12.8 0 4.5-2.5 8.1-5.1 10.3l-.7 1.9-.7-1.9c-2.6-2.2-5.1-5.8-5.1-10.3 0-5.8 3.6-9.3 5.8-12.8Z"
          />
          <path fill="#B8E9C8" d="M16 7.5v19c.4-.4.9-.9 1.3-1.4-.3-5.2-.3-11.2-1.3-17.6Z" />
        </svg>
      );
    case 'postgresql':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="15" r="10.5" fill="#336791" />
          <path
            d="M11.5 14c0-2.6 2-4.5 4.5-4.5s4.5 1.9 4.5 4.5c0 2.5-1.2 4.5-2.5 5.5v4.5"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="13.8" cy="13.5" r="1.2" fill="#FFFFFF" />
        </svg>
      );
    case 'mysql':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="2" y="6" width="28" height="20" rx="6" fill="#00758F" />
          <text
            x="16"
            y="19"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            SQL
          </text>
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            fill="#2496ED"
            d="M7 13h3v3H7v-3Zm3.8 0h3v3h-3v-3Zm3.8 0h3v3h-3v-3Zm-3.8-3.5h3v3h-3v-3Zm3.8 0h3v3h-3v-3Zm11.8 4.9c-.6-.4-2-.5-2.7-.3-.2-1.1-.9-2-1.8-2.6l-.4-.3-.3.4c-.6.8-.8 2-.5 3.1-.5.3-1.4.4-2.1.4H4.2c-.3 3.4 1.6 7.5 6.8 7.5 5.5 0 9.6-2.5 11.5-7 1 .1 2.2 0 2.9-.9.5-.6.6-1.2.4-1.5l-.4-.8Z"
          />
        </svg>
      );
    case 'aws':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect x="2" y="4" width="28" height="24" rx="6" fill="#232F3E" />
          <text
            x="16"
            y="17.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="800"
            fontFamily="Inter, sans-serif"
          >
            AWS
          </text>
          <path
            d="M8 21.5c4.5 2.4 11.5 2.4 16 0"
            stroke="#FF9900"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <rect
            x="6.5"
            y="6.5"
            width="19"
            height="19"
            rx="3"
            transform="rotate(45 16 16)"
            fill="#F05032"
          />
          <circle cx="16" cy="11.5" r="2" fill="#FFFFFF" />
          <circle cx="16" cy="20.5" r="2" fill="#FFFFFF" />
          <circle cx="20.5" cy="16" r="2" fill="#FFFFFF" />
          <path d="M16 11.5v9M16 12.5l4.5 3.5" stroke="#FFFFFF" strokeWidth="1.8" />
        </svg>
      );
    case 'linux':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#0F0F0F" />
          <ellipse cx="16" cy="18.5" rx="6.5" ry="7.5" fill="#FAFAF8" />
          <circle cx="13.5" cy="11" r="1.4" fill="#FAFAF8" />
          <circle cx="18.5" cy="11" r="1.4" fill="#FAFAF8" />
          <path d="M13.5 14h5l-2.5 2.5L13.5 14Z" fill="#F59E0B" />
        </svg>
      );
  }
}
