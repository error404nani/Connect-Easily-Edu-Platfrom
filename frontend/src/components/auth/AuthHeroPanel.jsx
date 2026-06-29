import React from 'react';

const benefits = [
  {
    label: 'Resources',
    text: 'Share and access study materials.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    label: 'Inquiries',
    text: 'Get real-time faculty support.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
  },
  {
    label: 'Sessions',
    text: 'Book live 1-on-1 video calls.',
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
];

export default function AuthHeroPanel() {
  return (
    <div className="relative flex h-[148px] shrink-0 flex-col justify-center overflow-hidden px-5 py-5 text-white sm:h-[168px] sm:px-6 lg:h-auto lg:min-h-screen lg:px-11 lg:py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-[center_30%] bg-no-repeat sm:bg-center lg:bg-center"
        style={{ backgroundImage: "url('/auth/hero-bg.png')" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-900/60 to-primary-950/70 lg:from-slate-950/80 lg:via-slate-900/55 lg:to-primary-950/65"
        aria-hidden
      />
      <div className="relative z-10 mx-auto w-full max-w-md lg:mx-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-200/90 sm:text-xs lg:text-sm">
          Connect Easily
        </p>
        <h1 className="poppins-text mt-1.5 text-lg font-bold leading-tight tracking-tight text-white sm:mt-2 sm:text-xl lg:mt-4 lg:text-3xl lg:leading-snug xl:text-4xl">
          Your Hub for Collaborative Learning.
        </h1>
        <p className="mt-1.5 line-clamp-2 max-w-lg text-xs leading-snug text-slate-300 sm:text-sm lg:mt-3 lg:line-clamp-none lg:text-base lg:leading-relaxed xl:text-lg">
          One place for materials, questions, and live help—without the clutter.
        </p>

        <ul className="mt-5 hidden space-y-4 border-t border-white/10 pt-6 lg:mt-9 lg:block">
          {benefits.map((b) => (
            <li key={b.label} className="flex items-start gap-3 text-base sm:text-lg">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-primary-200">
                {b.icon}
              </span>
              <span className="leading-relaxed text-slate-300">
                <span className="font-semibold text-white">{b.label}:</span>{' '}
                <span className="text-slate-400">{b.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
