import MenuProductList from './MenuProductList';
import { usePanelImages } from '../lib/panelImages';
import { SUNDAES, SUNDAE_PHOTOS, resolveBadge } from './menuCatalog';
import { MenuDivider } from './MenuPanelShared';
import { syncCategory, useSheetMenu } from '../lib/sheetSync';
import { cropStyle } from '../lib/crop';
import { assetUrl, sized, localSrcSet } from '../lib/photoUrl';

function normalizeName(name: string) {
  return name.replace(/[’']/g, '').toLowerCase();
}

const SUNDAE_ROWS = SUNDAE_PHOTOS.map((photo) => {
  const item = SUNDAES.find((sundae) => normalizeName(sundae.name) === normalizeName(photo.caption));
  if (!item) throw new Error(`No sundae description found for ${photo.caption}`);
  return { photo, item };
});

const SUNDAES_WITHOUT_PHOTOS = SUNDAES.filter(
  (sundae) => !SUNDAE_ROWS.some((row) => row.item.name === sundae.name),
);

export default function SundaesPanel() {
  const loadImages = usePanelImages();
  const sheetMenu = useSheetMenu();
  const sundaes = syncCategory(SUNDAES, sheetMenu, 'Sundaes', (row) => ({ name: String(row.name), note: String(row.description ?? '') }));
  // follow the owner's order from the dashboard
  // follow the owner's order; a photo uploaded in the dashboard replaces the built-in one,
  // and a new sundae with an uploaded photo gets its own photo row
  const photoRows = sundaes.flatMap((live) => {
    const row = SUNDAE_ROWS.find(({ item }) => item.name === live.name);
    if (live.upload) {
      const photo = { src: live.upload, alt: `${live.name} from Miss Oz`, caption: live.name, objectPosition: 'center' };
      return [{ photo, item: live }];
    }
    return row ? [{ photo: row.photo, item: live }] : [];
  });
  const withoutPhotos = sheetMenu
    ? sundaes.filter((sundae) => !photoRows.some((row) => row.item.name === sundae.name))
    : SUNDAES_WITHOUT_PHOTOS;
  return (
    <div className="flex-1 flex flex-col">
      <div className="mt-[clamp(18px,2.2vw,28px)] flex flex-col gap-[clamp(18px,2vw,26px)] max-[430px]:gap-5">
        {withoutPhotos.length > 0 && (
          <MenuProductList items={withoutPhotos} descriptionSize="large" />
        )}
        {photoRows.map(({ photo, item }, index) => {
          const photoOrder = index % 2 === 0 ? 'lg:order-1' : 'lg:order-2';
          const descriptionOrder = index % 2 === 0 ? 'lg:order-2' : 'lg:order-1';

          return (
            <article
              key={photo.src}
              className="menu-sundae-item grid grid-cols-1 items-center gap-[clamp(14px,2vw,24px)] max-[430px]:gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]"
            >
              <div
                className={`aspect-[4/5] w-full overflow-hidden rounded-[10px] ${photoOrder}`}
                style={{ boxShadow: '0 12px 28px rgba(28,13,12,0.17)' }}
              >
                <img
                  srcSet={loadImages ? localSrcSet(photo.src) : undefined}
                  sizes="(max-width: 767px) 92vw, 560px"
                  src={loadImages ? assetUrl(sized(photo.src, 1000)) : undefined}
                  alt={photo.alt}
                  width={960}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="block h-full w-full object-cover"
                  style={cropStyle(item.crop) ?? { objectPosition: photo.objectPosition }}
                />
              </div>
              <div className={`min-w-0 ${descriptionOrder}`}>
                <div className="menu-product-heading">
                <h3 className="menu-product-name text-[13px] sm:text-[14px] max-[430px]:text-[12px] font-bold uppercase tracking-[0.08em] leading-snug text-[var(--berry-deep)]">
                  {item.name}
                </h3>
                {item.price && <span className="menu-product-price hidden">{item.price}</span>}
                {resolveBadge(item.name, item.badgeKey) && (
                  <span className="menu-product-seal">
                    {resolveBadge(item.name, item.badgeKey)!.top} {resolveBadge(item.name, item.badgeKey)!.bottom}
                  </span>
                )}
                </div>
                {item.seasonalLabel && (
                  <p className="mt-1 text-[10px] max-[639px]:text-[12px] font-semibold text-[var(--marionberry)]">
                    {item.seasonalLabel}
                  </p>
                )}
                {item.note && (
                  <p className="menu-product-note mt-2 max-[430px]:mt-1 leading-relaxed max-[430px]:leading-[1.5] text-[15px] max-[639px]:text-[14px] text-[#604C4F]">
                    {item.note}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <div className="mt-auto">
        <MenuDivider className="mt-[clamp(16px,2vw,22px)]" />
      </div>
    </div>
  );
}
