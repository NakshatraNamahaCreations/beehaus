import Image from "next/image";

type Props = {
  src?: string;
  alt: string;
  tone?: string;
  className?: string;
  label?: string;
  priority?: boolean;
  sizes?: string;
};

/** Shows a real photo when `src` is set, otherwise a honey-toned placeholder. */
export function Photo({
  src,
  alt,
  tone = "from-[#d9a23a] to-[#5b4330]",
  className = "",
  label,
  priority,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: Props) {
  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className={`honeycomb absolute inset-0 flex items-end bg-gradient-to-br ${tone} p-5`}
        >
          {label && (
            <span className="font-serif text-lg italic text-white/85">{label}</span>
          )}
        </div>
      )}
    </div>
  );
}
