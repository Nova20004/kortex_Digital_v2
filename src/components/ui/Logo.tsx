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
  imgClassName = "h-16 sm:h-20",
  priority = false,
}: LogoProps) {
  return (
    <span className={`inline-flex shrink-0 select-none items-center ${className}`}>
      <Image
        src="/images/logo.png"
        alt="Kortex Digital"
        width={620}
        height={340}
        priority={priority}
        className={`w-auto max-w-none object-contain ${imgClassName}`}
      />
    </span>
  );
}