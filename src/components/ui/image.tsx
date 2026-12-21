import { forwardRef, type ImgHTMLAttributes, useEffect, useState } from 'react';
import './image.css';

const FALLBACK_IMAGE_URL = "https://static.wixstatic.com/media/12d367_4f26ccd17f8f4e3a8958306ea08c2332~mv2.png";
const STATIC_MEDIA_URL = "https://static.wixstatic.com/media/";

export type ImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  fittingType?: string;
  originWidth?: number;
  originHeight?: number;
  focalPointX?: number;
  focalPointY?: number;
};

function resolveImageUrl(url: string): string {
  if (url.startsWith('wix:image://v1/')) {
    const uri = url.replace('wix:image://v1/', '').split('#')[0].split('/')[0];
    return `${STATIC_MEDIA_URL}${uri}`;
  }
  return url;
}

export const Image = forwardRef<HTMLImageElement, ImageProps>(
  ({ src, fittingType, originWidth, originHeight, focalPointX, focalPointY, className, style, ...props }, ref) => {
    const [imgSrc, setImgSrc] = useState<string | undefined>(src ? resolveImageUrl(src) : undefined);

    useEffect(() => {
      setImgSrc(src ? resolveImageUrl(src) : undefined);
    }, [src]);

    if (!imgSrc) {
      return <div data-empty-image ref={ref as any} className={className} style={style} />;
    }

    return (
      <img
        ref={ref}
        src={imgSrc}
        className={className}
        style={{
          objectFit: fittingType === 'fit' ? 'contain' : 'cover',
          ...style,
        }}
        onError={() => {
          if (imgSrc !== FALLBACK_IMAGE_URL) {
            setImgSrc(FALLBACK_IMAGE_URL);
          }
        }}
        {...props}
      />
    );
  }
);
Image.displayName = 'Image';
