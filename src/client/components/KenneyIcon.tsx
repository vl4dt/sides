// Tintable renderer for the Kenney white-glyph icons (CC0, see the LICENSE.txt
// next to the assets). The source PNGs are solid-white silhouettes on a
// transparent background, so a CSS mask recolours them to any flat ink we
// want — camp colours, type colours, gold — without touching the art.

type KenneyIconProps = {
  /** Imported PNG url (white silhouette). */
  src: string;
  /** Rendered size in px. */
  size?: number;
  /** Fill colour applied through the mask. */
  color?: string;
  className?: string;
};

export const KenneyIcon = ({ src, size = 24, color, className }: KenneyIconProps) => (
  <span
    aria-hidden
    className={className}
    style={{
      display: 'inline-block',
      width: size,
      height: size,
      flexShrink: 0,
      backgroundColor: color ?? 'currentColor',
      WebkitMaskImage: `url(${src})`,
      maskImage: `url(${src})`,
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
    }}
  />
);