import { useLocation } from 'react-router-dom'
import Navbar, { StarLogo } from './Navbar'

const INNER_STARS = [
  { top: '4%', left: '3%', size: 'h-1 w-1', delay: '0s' },
  { top: '9%', left: '8%', size: 'h-1.5 w-1.5', delay: '1.1s' },
  { top: '6%', left: '15%', size: 'h-1 w-1', delay: '2.3s' },
  { top: '14%', left: '19%', size: 'h-1 w-1', delay: '0.5s' },
  { top: '18%', left: '6%', size: 'h-1 w-1', delay: '1.7s' },
  { top: '24%', left: '14%', size: 'h-1.5 w-1.5', delay: '0.9s' },
  { top: '29%', left: '24%', size: 'h-1 w-1', delay: '2.0s' },
  { top: '12%', left: '28%', size: 'h-1 w-1', delay: '1.4s' },
  { top: '7%', left: '38%', size: 'h-1 w-1', delay: '2.8s' },
  { top: '11%', left: '49%', size: 'h-1 w-1', delay: '0.4s' },
  { top: '8%', left: '62%', size: 'h-1.5 w-1.5', delay: '1.8s' },
  { top: '15%', left: '71%', size: 'h-1 w-1', delay: '0.7s' },
  { top: '9%', left: '80%', size: 'h-1.5 w-1.5', delay: '2.2s' },
  { top: '6%', left: '91%', size: 'h-1 w-1', delay: '0.2s' },
  { top: '17%', left: '95%', size: 'h-1 w-1', delay: '1.5s' },
  { top: '22%', left: '84%', size: 'h-1 w-1', delay: '2.6s' },
  { top: '28%', left: '76%', size: 'h-1.5 w-1.5', delay: '1.0s' },
  { top: '33%', left: '92%', size: 'h-1 w-1', delay: '2.1s' },
  { top: '37%', left: '5%', size: 'h-1.5 w-1.5', delay: '0.6s' },
  { top: '42%', left: '18%', size: 'h-1 w-1', delay: '1.9s' },
  { top: '46%', left: '86%', size: 'h-1 w-1', delay: '2.5s' },
  { top: '53%', left: '10%', size: 'h-1 w-1', delay: '0.3s' },
  { top: '58%', left: '28%', size: 'h-1.5 w-1.5', delay: '1.3s' },
  { top: '61%', left: '73%', size: 'h-1 w-1', delay: '2.4s' },
  { top: '67%', left: '14%', size: 'h-1 w-1', delay: '0.8s' },
  { top: '71%', left: '42%', size: 'h-1 w-1', delay: '1.6s' },
  { top: '69%', left: '88%', size: 'h-1.5 w-1.5', delay: '2.9s' },
  { top: '77%', left: '7%', size: 'h-1 w-1', delay: '1.2s' },
  { top: '81%', left: '24%', size: 'h-1 w-1', delay: '0.1s' },
  { top: '79%', left: '53%', size: 'h-1 w-1', delay: '2.2s' },
  { top: '84%', left: '68%', size: 'h-1.5 w-1.5', delay: '1.0s' },
  { top: '87%', left: '92%', size: 'h-1 w-1', delay: '0.4s' },
  { top: '92%', left: '16%', size: 'h-1 w-1', delay: '1.8s' },
  { top: '94%', left: '47%', size: 'h-1 w-1', delay: '2.7s' },
  { top: '93%', left: '81%', size: 'h-1 w-1', delay: '0.9s' },
]

const SPARKLE_STARS = [
  { top: '12%', left: '12%', size: 'h-4 w-4', color: 'text-indigo-200', delay: '0.2s' },
  { top: '26%', left: '8%', size: 'h-3 w-3', color: 'text-amber-100', delay: '1.4s' },
  { top: '19%', left: '23%', size: 'h-2.5 w-2.5', color: 'text-white', delay: '0.8s' },
  { top: '11%', left: '86%', size: 'h-4 w-4', color: 'text-cyan-200', delay: '0.5s' },
  { top: '25%', left: '90%', size: 'h-3 w-3', color: 'text-violet-200', delay: '1.9s' },
  { top: '16%', left: '76%', size: 'h-2.5 w-2.5', color: 'text-amber-100', delay: '1.1s' },
  { top: '44%', left: '93%', size: 'h-3 w-3', color: 'text-indigo-200', delay: '2.3s' },
  { top: '48%', left: '6%', size: 'h-2.5 w-2.5', color: 'text-cyan-100', delay: '0.6s' },
  { top: '72%', left: '19%', size: 'h-3 w-3', color: 'text-violet-200', delay: '1.7s' },
  { top: '75%', left: '82%', size: 'h-3.5 w-3.5', color: 'text-indigo-100', delay: '0.3s' },
]

function Sparkle({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 1l2.4 7.6L22 11l-7.6 2.4L12 21l-2.4-7.6L2 11l7.6-2.4L12 1z" />
    </svg>
  )
}

export default function Layout({ children }) {
  const { pathname } = useLocation()
  const isLanding = pathname === '/'

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#050816] text-[#F3F4F6]">
      {/* Inner Navbar Pages: layered midnight cosmic shades + twinkling starfield */}
      {!isLanding && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div className="absolute inset-0 bg-gradient-to-br from-[#050816] via-[#0A0F28] to-[#0D1230]" />
          <div className="absolute -top-32 -left-24 h-[30rem] w-[30rem] rounded-full bg-[#1E2558]/55 blur-[120px]" />
          <div className="absolute top-1/3 -right-28 h-[32rem] w-[32rem] rounded-full bg-[#241E54]/45 blur-[130px]" />
          <div className="absolute -bottom-32 left-1/3 h-[28rem] w-[28rem] rounded-full bg-[#14234A]/50 blur-[120px]" />
          {INNER_STARS.map((s, i) => (
            <span
              key={i}
              style={{ top: s.top, left: s.left, animationDelay: s.delay }}
              className={`animate-twinkle absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)] ${s.size}`}
            />
          ))}
          {SPARKLE_STARS.map((sp, i) => (
            <span
              key={`inner-sp-${i}`}
              style={{ top: sp.top, left: sp.left, animationDelay: sp.delay }}
              className={`animate-twinkle absolute drop-shadow-[0_0_8px_rgba(255,255,255,0.75)] ${sp.color}`}
            >
              <Sparkle className={sp.size} />
            </span>
          ))}
        </div>
      )}

      <Navbar />
      <main
        className={
          isLanding
            ? 'relative z-10 w-full flex-1'
            : 'relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8'
        }
      >
        {children}
      </main>
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#050816]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-white">
            <StarLogo className="h-4 w-4 text-indigo-300" />
            <span>ProjIQ</span>
          </div>
          <p className="max-w-lg text-left sm:text-right">
            Project-driven technical interview preparation for freshers. Resume PDFs are processed strictly in memory and never permanently stored.
          </p>
        </div>
      </footer>
    </div>
  )
}
