import React from 'react';
import Image from '../components/image';
import { focusRing } from '../components/sharedStyles';
/** The brand as a link home: the logo named by the site, or the name as text. Shared by `SiteHeader` and `SiteFooter`, not public. */
export function SiteBrandLink(_a) {
    var _b;
    var brand = _a.brand;
    return (<a href={brand.href} className={"flex shrink-0 items-center rounded-control text-subtitle1 text-fg-primary no-underline ".concat(focusRing)}>
      {brand.src ? <Image src={brand.src} alt={brand.name} width={brand.width} height={(_b = brand.height) !== null && _b !== void 0 ? _b : 28}/> : brand.name}
    </a>);
}
