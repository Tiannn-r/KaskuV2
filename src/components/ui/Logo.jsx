import Image from "next/image";
import Link from "next/link";

export function Logo({
  size = "md",
  showText = true,
  subtitle = "Sistem Kas Kelas",
  href = "/",
  className = "",
  priority = false,
}) {
  const sizeMap = {
    xs: { px: 28, box: "w-7 h-7", text: "text-sm", sub: "text-[9px]" },
    sm: { px: 32, box: "w-8 h-8", text: "text-base", sub: "text-[10px]" },
    md: { px: 40, box: "w-10 h-10", text: "text-lg", sub: "text-[11px]" },
    lg: { px: 48, box: "w-12 h-12", text: "text-xl", sub: "text-xs" },
    xl: { px: 64, box: "w-16 h-16", text: "text-2xl", sub: "text-xs" },
  };

  const config = sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`inline-flex items-center gap-2.5 group ${className}`}>
      <div
        className={`${config.box} flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0 drop-shadow-sm`}
      >
        <Image
          src="/logo.png"
          alt="KasKu Logo"
          width={config.px}
          height={config.px}
          className="w-full h-full object-contain"
          priority={priority}
        />
      </div>

      {showText && (
        <div className="leading-tight text-left">
          <span
            className={`font-bold tracking-tight text-slate-900 dark:text-white block ${config.text}`}
          >
            KasKu
          </span>
          {subtitle && (
            <span
              className={`text-slate-500 dark:text-slate-400 font-medium block ${config.sub}`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex">
        {content}
      </Link>
    );
  }

  return content;
}
