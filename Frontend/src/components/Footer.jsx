import { Heart } from "lucide-react";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#3E1412] text-[#FDF3F0]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 text-center sm:flex-row sm:px-6 lg:px-8">
        <BrandLogo light sizeClass="text-2xl" />

        <p className="text-xs text-[#FDF3F0]/80 sm:text-sm">
          &copy; {new Date().getFullYear()} SweetBite. All rights reserved.
        </p>

        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FDF3F0] sm:text-sm">
          <span>Sweet Moments. Always.</span>
          <Heart className="h-4 w-4 fill-[#D85B6B] text-[#D85B6B]" />
        </p>
      </div>
    </footer>
  );
}
