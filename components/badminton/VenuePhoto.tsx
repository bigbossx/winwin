// Photos are hosted by Amap; show nothing when there is none.
export default function VenuePhoto({ url, className }: { url: string | null; className: string }) {
  if (!url) return null
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" className={`shrink-0 object-cover bg-line ${className}`} />
}
