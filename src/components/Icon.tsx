import React from 'react';
import { StyleProp, Text, TextStyle } from 'react-native';

/**
 * Pixel-art icons from the `pixelarticons` set, exposed as a monochrome icon
 * font (bundled at assets/fonts/pixelart-icons-font.ttf). Each entry maps a
 * semantic name to the font's Private Use Area codepoint.
 */
const FONT_FAMILY = 'pixelart-icons-font';

export type IconName =
  | 'booksList'
  | 'resumeBook'
  | 'upload'
  | 'notes'
  | 'newNote'
  | 'editNote'
  | 'settings'
  | 'credits'
  | 'cursor'
  | 'delete';

const GLYPHS: Record<IconName, string> = {
  booksList: '\uebd6', // library
  resumeBook: '\ueab5', // book-open
  upload: '\ued09', // upload
  notes: '\uec19', // notes
  newNote: '\uec34', // plus-box
  editNote: '\uec25', // pen-square
  settings: '\uec71', // settings-2 (sliders)
  credits: '\uebb1', // heart
  cursor: '\ueb4f', // cursor-minimal
  delete: '\uecf7', // trash
};

interface IconProps {
  name: IconName;
  size: number;
  color: string;
  style?: StyleProp<TextStyle>;
}

export const Icon: React.FC<IconProps> = ({ name, size, color, style }) => (
  <Text
    allowFontScaling={false}
    style={[{ fontFamily: FONT_FAMILY, fontSize: size, color }, style]}
  >
    {GLYPHS[name]}
  </Text>
);
