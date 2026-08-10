import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLOR_ORDER, Theme, accentOf } from '../theme/themes';
import { FontSizeName, Typography } from '../theme/typography';
import { useAppState } from '../state/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useThemedStyles } from '../theme/useThemedStyles';
import { Carousel, Section, SettingsScrollView } from './SettingsControls';
import { ListFooter } from './ListFooter';

const SIZE_LABELS: Record<FontSizeName, string> = {
  S: 'SMALL',
  M: 'MEDIUM',
  L: 'LARGE',
};

const HIT_SLOP = { top: 14, bottom: 14, left: 14, right: 14 };

/**
 * Settings (HOME key 7). Sections are stacked with the title ABOVE each
 * control. COLOR is a looping carousel of colour squares (centre = selected,
 * rendered larger); MODE and FONT are labelled value pickers. ↑/↓ pick the
 * active section, ←/→ change it via the key dispatcher; taps drive the setters.
 */
export const SettingsScreen: React.FC = () => {
  const styles = useThemedStyles(makeStyles);
  const { state, dispatch } = useAppState();
  const { colorName, mode, fontSize, cycleColor, cycleMode, cycleFont } = useTheme();

  const select = (index: number) => dispatch({ type: 'SETTINGS_SELECT_ROW', index });
  const colorIndex = COLOR_ORDER.indexOf(colorName);

  const renderPicker = (index: number, value: string, cycle: (dir: 1 | -1) => void) => (
    <View style={styles.picker}>
      <TouchableOpacity
        hitSlop={HIT_SLOP}
        onPress={() => {
          select(index);
          cycle(-1);
        }}
      >
        <Text style={styles.arrow}>←</Text>
      </TouchableOpacity>
      <Text style={styles.value}>{value}</Text>
      <TouchableOpacity
        hitSlop={HIT_SLOP}
        onPress={() => {
          select(index);
          cycle(1);
        }}
      >
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <SettingsScrollView activeIndex={state.settingsIndex}>
        <Section title="COLOR" index={0} active={state.settingsIndex === 0} onPress={() => select(0)}>
          <Carousel
            items={COLOR_ORDER}
            selectedIndex={colorIndex}
            big={42}
            small={26}
            onPrev={() => {
              select(0);
              cycleColor(-1);
            }}
            onNext={() => {
              select(0);
              cycleColor(1);
            }}
            renderItem={(name, selected, size) => (
              <View
                style={[
                  styles.swatch,
                  { width: size, height: size, backgroundColor: accentOf(name, mode) },
                  selected && styles.swatchSelected,
                ]}
              />
            )}
          />
        </Section>

        <Section title="MODE" index={1} active={state.settingsIndex === 1} onPress={() => select(1)}>
          {renderPicker(1, mode === 'dark' ? 'DARK' : 'LIGHT', cycleMode)}
        </Section>

        <Section title="FONT" index={2} active={state.settingsIndex === 2} onPress={() => select(2)}>
          {renderPicker(2, SIZE_LABELS[fontSize], cycleFont)}
        </Section>
      </SettingsScrollView>
      <ListFooter text="↑ ↓ Select | ← → Change | BACK: Home" />
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    container: { flex: 1 },
    picker: { flexDirection: 'row', alignItems: 'center' },
    arrow: {
      color: theme.accent,
      fontSize: 26 * type.scale,
      paddingHorizontal: 12,
      fontFamily: type.family,
    },
    value: {
      color: theme.text,
      fontSize: 18 * type.scale,
      minWidth: 110 * type.scale,
      textAlign: 'center',
      letterSpacing: 1,
      fontFamily: type.family,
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
  });
