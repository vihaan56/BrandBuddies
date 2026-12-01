/**
 * Responsive image element using pre-generated WebP + JPG assets with explicit dimensions
 * to prevent Cumulative Layout Shift (CLS) and optimize LCP vs lazy loading.
 */
export default function EditorialImage({
  basePath,
  alt,
  width = 1200,
  height = 900,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className = 'w-full h-full object-cover',
}) {
  return (
    <picture className="block h-full w-full">
      <source
        type="image/webp"
        srcSet={`${basePath}-800.webp 800w, ${basePath}-1400.webp 1400w`}
        sizes={sizes}
      />
      <img
        src={`${basePath}-1400.jpg`}
        srcSet={`${basePath}-800.jpg 800w, ${basePath}-1400.jpg 1400w`}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? 'sync' : 'async'}
        className={className}
      />
    </picture>
  );
}
