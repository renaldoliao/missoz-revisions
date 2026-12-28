import { cropStyle } from '../lib/crop';
import { usePanelImages } from '../lib/panelImages';
import { assetUrl, sized, localSrcSet } from '../lib/photoUrl';
export type MenuPhotoGridItem = {
  src: string;
  alt: string;
  caption: string;
  objectPosition?: string;
  crop?: string;
};

type MenuPhotoGridProps = {
  photos: MenuPhotoGridItem[];
  layout?: 'standard' | 'sundaes';
  aspectRatio?: 'square' | 'portrait';
  showCaptions?: boolean;
};

export default function MenuPhotoGrid({
  photos,
  layout = 'standard',
  aspectRatio = 'portrait',
  showCaptions = true,
}: MenuPhotoGridProps) {
  const loadImages = usePanelImages();
  const desktopColumns = layout === 'sundaes' ? 3 : Math.max(1, Math.min(3, photos.length));
  const desktopGridColumns = desktopColumns === 3
    ? 'xl:grid-cols-3'
    : desktopColumns === 2
      ? 'xl:grid-cols-2'
      : 'xl:grid-cols-1';
  const gridColumns = `grid-cols-1 md:grid-cols-2 ${desktopGridColumns}`;
  const imageAspect = aspectRatio === 'portrait' ? 'aspect-[4/5]' : 'aspect-square';
  const unpairedPhotoClass = 'md:col-span-2 md:w-1/2 md:justify-self-center xl:col-span-1 xl:w-full';

  return (
    <div className={`menu-photo-grid mx-auto grid w-full max-w-[760px] ${gridColumns} gap-[20px]`}>
      {photos.map((photo, index) => {
        const isUnpairedLastPhoto = photos.length % 2 === 1 && index === photos.length - 1;

        return (
          <figure
            key={photo.src}
            className={`w-full max-w-[240px] justify-self-center overflow-hidden rounded-[12px] border border-[rgba(115,32,62,0.16)] bg-white/75 ${
              isUnpairedLastPhoto ? unpairedPhotoClass : ''
            }`}
          >
            <img
              srcSet={loadImages ? localSrcSet(photo.src) : undefined}
              sizes="(max-width: 767px) 50vw, 480px"
              src={loadImages ? assetUrl(sized(photo.src, 900)) : undefined}
              alt={photo.alt}
              width={960}
              height={aspectRatio === 'portrait' ? 1200 : 960}
              loading="lazy"
              decoding="async"
              className={`block ${imageAspect} w-full object-cover`}
              style={cropStyle(photo.crop) ?? { objectPosition: photo.objectPosition }}
            />
            {showCaptions && (
              <figcaption
                className="grid min-h-14 w-full min-w-0 place-items-center whitespace-normal break-words bg-[var(--berry-deep)] px-2 py-2.5 text-center text-[12px] max-[430px]:text-[12px] font-semibold leading-[1.35] text-[var(--cream-hi)]"
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {photo.caption}
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}