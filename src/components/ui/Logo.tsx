import Image from "next/image";

interface LogoProps {
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  showText?: boolean;
  colorClassName?: string;
  markClassName?: string;
  accentClassName?: string;
}

export function Logo({
  className = "",
  imgClassName = "h-9 sm:h-11",
  priority = false,
}: LogoProps) {
  return (
    <span className={`inline-flex shrink-0 select-none items-center ${className}`}>
      <Image
        src="/images/logo.png"
        alt="Kortex Digital"
        width={1046}
        height={404}
        priority={priority}
        className={`w-auto max-w-none object-contain ${imgClassName}`}
      />
    </span>
  );
}