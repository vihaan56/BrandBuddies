import { usePublicContent } from '../PublicContent';
import bbLogoDark from '../assets/bb-logo-dark.webp';
import bbLogoLight from '../assets/bb-logo-light.webp';

/**
 * Official Brand Buddies symmetrical mirrored BB monogram.
 * Preserves original aspect ratio (561:310) without distortion or redesign.
 */
export default function BrandLogo({
  variant = 'dark',
  className = 'h-7 w-auto',
  alt = 'Brand Buddies monogram',
  decorative = false,
}) {
  const identity = usePublicContent()?.identity;
  const src = variant === 'light' ? identity?.lightLogo || bbLogoLight : identity?.darkLogo || bbLogoDark;

  return (
    <img
      src={src}
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? 'true' : undefined}
      width={561}
      height={310}
      className={`block select-none object-contain ${className}`}
      decoding="async"
    />
  );
}
