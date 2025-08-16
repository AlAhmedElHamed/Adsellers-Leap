import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

export default function Logo({ className }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="#00D47E"/>
        <path d="M2 17L12 22L22 17L12 12L2 17Z" fill="#025964"/>
        <path d="M2 7L12 12V22L2 17V7Z" fill="#00D47E" fillOpacity="0.6"/>
        <path d="M22 7L12 12V22L22 17V7Z" fill="#025964" fillOpacity="0.6"/>
      </svg>
      <span className="text-xl font-bold text-[#025964]">Sequence</span>
    </div>
  );
}
