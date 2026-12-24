interface BrandMarkProps {
  size?: number;
  className?: string;
}

const LOGO_SRC = '/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.38.19_854980fe.jpeg';

export function BrandMark({ size = 36, className = '' }: BrandMarkProps) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DDE1F0] bg-white p-0.5 dark:border-[#202A52] ${className}`}
    >
      <img
        src={LOGO_SRC}
        alt="AIMultiNexa logo"
        width={size}
        height={size}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
