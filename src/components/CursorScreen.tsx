import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { CURSOR_COLORS, CURSOR_INFILLS, CURSOR_STYLES, CursorStyle, infillColorFor } from '../theme/cursor';
import { useAppState } from '../state/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useThemedStyles } from '../theme/useThemedStyles';
import { openCursorPermissions } from '../native/cursorPermissions';
import { Carousel, Section, SettingsScrollView } from './SettingsControls';
import { ListFooter } from './ListFooter';

const HIT_SLOP = { top: 14, bottom: 14, left: 14, right: 14 };

const preview = StyleSheet.create({
  clip: { overflow: 'hidden' },
  img: { position: 'absolute' },
  fallback: { borderRadius: 999 },
});

/**
 * Renders a cursor style, tinted to the chosen colour. When trim bounds are
 * known the opaque art is normalised so its larger side fills `size` (centred),
 * making every style the same visible size despite differing PNG padding — this
 * mirrors what the native overlay does. When an infill colour is given, the
 * shape's interior mask is drawn (tinted) underneath the outline. Falls back to
 * a plain fit, then a dot.
 */
const CursorPreview: React.FC<{ style: CursorStyle; size: number; color: string; infill?: string | null }> = ({
  style,
  size,
  color,
  infill,
}) => {
  if (style.image && style.trim) {
    const { iw, ih, x, y, w, h } = style.trim;
    const scale = size / Math.max(w, h);
    const left = (size - w * scale) / 2 - x * scale;
    const top = (size - h * scale) / 2 - y * scale;
    const layer = { left, top, width: iw * scale, height: ih * scale };
    return (
      <View style={[preview.clip, { width: size, height: size }]}>
        {style.fill && infill ? (
          <Image source={style.fill} resizeMode="stretch" style={[preview.img, layer, { tintColor: infill }]} />
        ) : null}
        <Image source={style.image} resizeMode="stretch" style={[preview.img, layer, { tintColor: color }]} />
      </View>
    );
  }
  if (style.image) {
    return (
      <Image
        source={style.image}
        style={{ width: size, height: size, tintColor: color }}
        resizeMode="contain"
      />
    );
  }
  return <View style={[preview.fallback, { width: size * 0.7, height: size * 0.7, backgroundColor: color }]} />;
};

/**
 * Cursor settings (HOME key 8). Titles sit ABOVE each control. STYLE and COLOR
 * are looping carousels (centre item = selected, larger); SIZE, OPACITY and
 * SENSITIVITY are bars; the last section opens the Android permission screens.
 * ↑/↓ pick a section, ←/→ adjust, ENTER on the last one opens permissions — all
 * via the key dispatcher; taps mirror it. Appearance is pushed live to the
 * native accessibility-overlay cursor.
 */
export const CursorScreen: React.FC = () => {
  const styles = useThemedStyles(makeStyles);
  const { state, dispatch } = useAppState();
  const { mode } = useTheme();
  const { cursor, cursorIndex } = state;

  const colorEntry = CURSOR_COLORS[cursor.colorIndex];
  const color = colorEntry.value;
  const infill = infillColorFor(cursor.infillIndex);

  // A black cursor on a dark theme (or a white cursor on a light theme) would be
  // invisible in the sample, so back it with a contrasting box just for preview.
  const previewBox =
    colorEntry.id === 'black' && mode === 'dark'
      ? '#FFFFFF'
      : colorEntry.id === 'white' && mode === 'light'
        ? '#000000'
        : null;

  // Mirror the native cursor sizing (CursorAccessibilityService MIN/MAX_SIZE_DP =
  // 32..96) so the sample is the true on-screen size. RN units are dp, matching
  // the native `dp * density` overlay, so the preview is physically 1:1.
  const previewSize = Math.round(32 + cursor.size * 64);

  const select = (index: number) => dispatch({ type: 'CURSOR_SELECT_ROW', index });
  const adjust = (index: number, dir: 1 | -1) => {
    dispatch({ type: 'CURSOR_SELECT_ROW', index });
    dispatch({ type: 'CURSOR_ADJUST', dir });
  };

  const renderBar = (index: number, value: number) => (
    <View style={styles.barRow}>
      <TouchableOpacity hitSlop={HIT_SLOP} onPress={() => adjust(index, -1)}>
        <Text style={styles.arrow}>←</Text>
      </TouchableOpacity>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(value * 100)}%` }]} />
      </View>
      <Text style={styles.pct}>{Math.round(value * 100)}%</Text>
      <TouchableOpacity hitSlop={HIT_SLOP} onPress={() => adjust(index, 1)}>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <SettingsScrollView activeIndex={cursorIndex}>
        <View style={styles.preview}>
          <View style={[styles.previewBox, previewBox ? { backgroundColor: previewBox } : null]}>
            <View style={{ opacity: cursor.opacity }}>
              <CursorPreview
                style={CURSOR_STYLES[cursor.styleIndex]}
                size={previewSize}
                color={color}
                infill={infill}
              />
            </View>
          </View>
        </View>

        <Section title="STYLE" index={0} active={cursorIndex === 0} onPress={() => select(0)}>
          <Carousel
            items={CURSOR_STYLES}
            selectedIndex={cursor.styleIndex}
            big={38}
            small={24}
            onPrev={() => adjust(0, -1)}
            onNext={() => adjust(0, 1)}
            renderItem={(style, _selected, size) => (
              <CursorPreview style={style} size={size} color={color} infill={infill} />
            )}
          />
        </Section>

        <Section title="COLOR" index={1} active={cursorIndex === 1} onPress={() => select(1)}>
          <Carousel
            items={CURSOR_COLORS}
            selectedIndex={cursor.colorIndex}
            big={42}
            small={26}
            onPrev={() => adjust(1, -1)}
            onNext={() => adjust(1, 1)}
            renderItem={(c, selected, size) => (
              <View
                style={[
                  styles.swatch,
                  { width: size, height: size, backgroundColor: c.value },
                  selected && styles.swatchSelected,
                ]}
              />
            )}
          />
        </Section>

        <Section title="INFILL" index={2} active={cursorIndex === 2} onPress={() => select(2)}>
          <Carousel
            items={CURSOR_INFILLS}
            selectedIndex={cursor.infillIndex}
            big={42}
            small={26}
            onPrev={() => adjust(2, -1)}
            onNext={() => adjust(2, 1)}
            renderItem={(c, selected, size) =>
              c.value === null ? (
                <View style={[styles.swatch, styles.infillNone, { width: size, height: size }, selected && styles.swatchSelected]}>
                  <View style={[styles.infillSlash, { width: size * 1.3 }]} />
                </View>
              ) : (
                <View
                  style={[
                    styles.swatch,
                    { width: size, height: size, backgroundColor: c.value },
                    selected && styles.swatchSelected,
                  ]}
                />
              )
            }
          />
        </Section>

        <Section title="SIZE" index={3} active={cursorIndex === 3} onPress={() => select(3)}>
          {renderBar(3, cursor.size)}
        </Section>

        <Section title="OPACITY" index={4} active={cursorIndex === 4} onPress={() => select(4)}>
          {renderBar(4, cursor.opacity)}
        </Section>

        <Section title="SENSITIVITY" index={5} active={cursorIndex === 5} onPress={() => select(5)}>
          {renderBar(5, cursor.sensitivity)}
        </Section>

        <Section title="FEATURE" index={6} active={cursorIndex === 6} onPress={() => select(6)}>
          <TouchableOpacity activeOpacity={0.7} style={styles.permButton} onPress={openCursorPermissions}>
            <Text style={styles.permText}>OPEN PERMISSIONS</Text>
          </TouchableOpacity>
        </Section>
      </SettingsScrollView>
      <ListFooter text="↑ ↓ Select | ← → Adjust | ENTER: Perms | BACK: Home" />
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    container: { flex: 1 },
    preview: {
      height: 112,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 2,
    },
    previewBox: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: 6,
      borderRadius: 4,
    },
    swatch: {
      borderRadius: 3,
      borderWidth: 1,
      borderColor: theme.border,
    },
    swatchSelected: {
      borderColor: theme.accent,
      borderWidth: 2,
    },
    infillNone: {
      backgroundColor: theme.surface,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    infillSlash: {
      height: 2,
      backgroundColor: theme.danger,
      transform: [{ rotate: '-45deg' }],
    },
    barRow: { flexDirection: 'row', alignItems: 'center' },
    arrow: {
      color: theme.accent,
      fontSize: 24 * type.scale,
      paddingHorizontal: 10,
      fontFamily: type.family,
    },
    track: {
      width: 120 * type.scale,
      height: 8,
      borderRadius: 2,
      backgroundColor: theme.border,
      overflow: 'hidden',
    },
    fill: { height: '100%', backgroundColor: theme.accent },
    pct: {
      color: theme.text,
      fontSize: 14 * type.scale,
      minWidth: 48 * type.scale,
      textAlign: 'center',
      fontFamily: type.family,
    },
    permButton: {
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: theme.accent,
    },
    permText: {
      color: theme.accent,
      fontSize: 14 * type.scale,
      letterSpacing: 1,
      fontFamily: type.family,
    },
  });
