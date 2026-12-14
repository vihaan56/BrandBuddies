/**
 * Responsive image element using pre-generated WebP + JPG assets with explicit dimensions
 * to prevent Cumulative Layout Shift (CLS) and optimize LCP vs lazy loading.
 */
export function imageSource(path) {
  return /^(https?:)?\/\//i.test(path) || /\.[a-z0-9]+(?:[?#]|$)/i.test(path)
    ? path
    : path + '-1400.jpg';
}

export default function EditorialImage({
  basePath,
  alt,
  width = 1200,
  height = 900,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className = 'w-full h-full object-cover',
}) {
  const src = imageSource(basePath);
  const responsive = src !== basePath;
  return (
    <picture className="block h-full w-full">
      {responsive && (
        <source
          type="image/webp"
          srcSet={`${basePath}-800.webp 800w, ${basePath}-1400.webp 1400w`}
          sizes={sizes}
        />
      )}
      <img
        src={src}
        srcSet={responsive ? `${basePath}-800.jpg 800w, ${src} 1400w` : undefined}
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
