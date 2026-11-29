import React from 'react';
import Image from '../components/image';
import { focusRing } from '../components/sharedStyles';
import type { SiteBrand } from '../components/siteHeader';

/** The brand as a link home: the logo named by the site, or the name as text. Shared by `SiteHeader` and `SiteFooter`, not public. */
export function SiteBrandLink({ brand }: { brand: SiteBrand }) {
  return (
    <a
      href={brand.href}
      className={`flex shrink-0 items-center rounded-control text-subtitle1 text-fg-primary no-underline ${focusRing}`}
    >
      {brand.src ? <Image src={brand.src} alt={brand.name} width={brand.width} height={brand.height ?? 28} /> : brand.name}
    </a>
  );
}
