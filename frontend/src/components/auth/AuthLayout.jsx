import React from 'react';
import AuthHeroPanel from './AuthHeroPanel';

/**
 * Split auth shell (~60/40): compact hero left, form vertically centered on the right.
 */
export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Mobile: hero = compact top banner; form = full width below. Desktop: 60/40 row. */}
      <div className="flex min-h-screen flex-col lg:flex-row">
        <div className="shrink-0 lg:w-3/5">
          <AuthHeroPanel />
        </div>
        <div
          className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-[#F8FAFC] lg:w-2/5 lg:flex-none lg:overflow-y-auto"
          style={{
            backgroundImage: "url('/auth/form-bg.png')",
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="flex min-h-0 flex-1 flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 lg:px-12 xl:px-16 lg:py-12 xl:py-14 min-h-[min(100dvh,100vh)] lg:min-h-0">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-8 flex flex-col items-center text-center">
                <div className="relative mb-4 h-24 w-24 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-white shadow-sm sm:h-28 sm:w-28 md:h-32 md:w-32">
                  <img
                    src="/logo.png"
                    srcSet="/logo@2x.png 2x, /logo.png 1x"
                    alt="Connect Easily"
                    width={512}
                    height={512}
                    decoding="async"
                    className="absolute left-1/2 top-1/2 max-h-none max-w-none -translate-x-1/2 -translate-y-1/2 object-contain [height:152%] [width:152%] sm:[height:148%] sm:[width:148%] md:[height:142%] md:[width:142%]"
                  />
                </div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">Connect Easily</h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">Bridging students and faculty</p>
              </div>
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
