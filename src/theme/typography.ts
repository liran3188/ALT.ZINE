/**
 * Typography scale. The whole UI uses the VT323 pixel font; the user-selectable
 * font size multiplies every base size defined in the component style factories.
 */
export type FontSizeName = 'S' | 'M' | 'L';

export const FONT_FAMILY = 'VT323-Regular';

export const FONT_SIZE_ORDER: FontSizeName[] = ['S', 'M', 'L'];

export const FONT_SCALES: Record<FontSizeName, number> = {
  S: 0.85,
  M: 1,
  L: 1.25,
};

export interface Typography {
  family: string;
  scale: number;
  size: FontSizeName;
}

export const createTypography = (size: FontSizeName): Typography => ({
  family: FONT_FAMILY,
  scale: FONT_SCALES[size],
  size,
});
