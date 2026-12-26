/** A square cover. Spotify asks for covers uncropped, with slightly rounded corners and nothing on top. */
export default function Cover({ src, className }: { src?: string; className: string }) {
  const box = `aspect-square shrink-0 rounded-[4px] bg-code ${className}`;
  if (!src) return <span className={`block ${box}`} />;
  return <img src={src} alt="" loading="lazy" className={`object-contain ${box}`} />;
}
