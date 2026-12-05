import { cn } from "@/lib/utils";

interface ProBadgeProps {
  size?: "xs" | "sm" | "md";
  className?: string;
}

const ProBadge = ({ size = "xs", className }: ProBadgeProps) => {
  const sizeClasses =
    size === "md"
      ? "px-2.5 py-0.5 text-[11px] tracking-[0.12em]"
      : size === "sm"
      ? "px-2 py-[2px] text-[10px] tracking-[0.1em]"
      : "px-1.5 py-[1px] text-[9px] tracking-[0.09em]";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-bold uppercase leading-none shrink-0 select-none",
        "bg-gradient-to-r from-[#F9E076] via-[#E8B938] to-[#D4971F] text-[#1A1302]",
        "border border-[#FFE89C]/70 shadow-[0_1px_6px_rgba(232,185,56,0.28)]",
        sizeClasses,
        className
      )}
    >
      PRO
    </span>
  );
};

export default ProBadge;
