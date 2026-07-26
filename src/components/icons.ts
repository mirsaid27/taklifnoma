// @ts-nocheck
import * as lucide from 'lucide';

/** Lucide ikonkani SVG elementga aylantirish */
export function iconToElement(
  icon: any,
  attrs: Record<string, string | number> = {}
): SVGElement {
  const defaultAttrs = {
    'stroke-width': 1.5,
    width: 24,
    height: 24,
    ...attrs,
  };
  return lucide.createElement(icon, defaultAttrs);
}

/** Lucide ikonkani HTML string sifatida olish */
export function iconToHtml(
  icon: any,
  attrs: Record<string, string | number> = {}
): string {
  const el = iconToElement(icon, attrs);
  return el.outerHTML;
}
