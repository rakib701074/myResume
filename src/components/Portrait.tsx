import Image from "next/image";
import { profile } from "@/content/profile";

/** Owner photo when configured (`profile.contact.photo`), otherwise a monogram. Never a stock/AI image. */
export function Portrait({ className = "", priority = false, sizes = "160px" }: { className?: string; priority?: boolean; sizes?: string }) {
  const { photo } = profile.contact;
  return (
    <div className={`relative overflow-hidden [container-type:inline-size] rounded-full border border-border bg-gradient-to-br from-accent/30 to-accent2/30 ${className}`}>
      {photo ? (
        // Source is a tall selfie (719x1600): crop to the face and keep the lower-corner camera watermark out of frame.
        <Image src={photo} alt={`Portrait of ${profile.name}`} fill priority={priority} sizes={sizes} className="object-cover object-[50%_30%]" />
      ) : (
        <div className="flex h-full w-full items-center justify-center" role="img" aria-label={`${profile.name} monogram`}>
          <span className="gradient-text text-[34cqw] font-bold leading-none tracking-tight">SK</span>
        </div>
      )}
    </div>
  );
}
