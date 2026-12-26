import { useState } from "react";
import { CakeSlice } from "lucide-react";

export default function SafeImage({ src, alt, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FDF3F0] text-[#3E1412]/50 ${className}`}
        role="img"
        aria-label={alt || "Bakery item"}
      >
        <CakeSlice className="h-10 w-10 text-[#D85B6B]/70" />
        <span className="mt-1 text-xs font-medium text-[#3E1412]/50">SweetBite</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}
