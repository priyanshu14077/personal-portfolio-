import { cn } from "@/lib/utils"
import { photos, type PhotoKey } from "@/data/photos"

/** A photograph slot: the picture fills the box; `imgClassName` and `data-photo` let motion target the img. */
export function Photo({
  name,
  className,
  imgClassName,
  eager = false,
}: {
  name: PhotoKey
  className?: string
  imgClassName?: string
  eager?: boolean
}) {
  const photo = photos[name]
  return (
    <div className={cn("relative overflow-hidden bg-navy", className)}>
      <img
        data-photo
        src={photo.src}
        alt={photo.alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cn("absolute inset-0 h-full w-full object-cover", imgClassName)}
      />
    </div>
  )
}
