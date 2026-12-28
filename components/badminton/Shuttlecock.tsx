// The logo: a shuttlecock in flight, cork first.
export default function Shuttlecock({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={`shrink-0 ${className}`} strokeLinejoin="round" strokeLinecap="round">
      <g transform="rotate(38 20 20)">
        <path className="fill-white stroke-white" strokeWidth="2" d="M15 25 7 6.5Q9.5 3 12.8 5.6 16.2 1.6 20 4.8 23.8 1.6 27.2 5.6 30.5 3 33 6.5L25 25Z" />
        <path className="fill-none stroke-cobalt" strokeWidth="1.5" d="M17.6 24 12.8 8M20 24V7.5M22.4 24 27.2 8M11.8 16.5Q20 19 28.2 16.5" />
        <path className="fill-lemon" d="M14 27H26V30.5A6 6 0 0 1 14 30.5Z" />
      </g>
    </svg>
  )
}
