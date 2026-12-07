/**
 * Custom next/image loader.
 * - Unsplash photos are resized by Unsplash's own CDN (imgix), which saves
 *   your Vercel image-optimisation quota.
 * - Local files are served as-is (the `w` param is ignored by static hosting).
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "max");
    return url.toString();
  }
  return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
}
