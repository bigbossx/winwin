const PATHS = {
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a4 4 0 0 0 3.6 4M17 6h3v1a4 4 0 0 1-3.6 4M12 14v4M8.5 20h7M10 18h4',
  leave: 'M14 4H6v16h8M10 12h10M16.5 8.5 20 12l-3.5 3.5',
  pencil: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  check: 'M5 12.5 10 17.5 19.5 7',
  swap: 'M4 8h14M14.5 4.5 18 8l-3.5 3.5M20 16H6M9.5 12.5 6 16l3.5 3.5',
}

// Decoration only: the button around it carries the label.
export default function Icon({ name, className }: { name: keyof typeof PATHS; className: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d={PATHS[name]} /></svg>
}
