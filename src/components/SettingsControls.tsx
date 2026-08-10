import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import {
  LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useThemedStyles } from '../theme/useThemedStyles';

const HIT_SLOP = { top: 16, bottom: 16, left: 16, right: 16 };

interface ScrollRegistry {
  setLayout: (index: number, y: number, height: number) => void;
}

const ScrollRegistryContext = createContext<ScrollRegistry | null>(null);

/**
 * Vertical container for settings Sections that keeps the ACTIVE section in
 * view. Selection is driven entirely by the JS key dispatcher (not the platform
 * focus engine), so this just centres the active section whenever the active
 * index changes — clamped so we never overscroll, which naturally pins the first
 * section to the top and the last to the bottom while keeping it fully visible.
 * The footer lives OUTSIDE this view, so content can never collide with it.
 */
export const SettingsScrollView: React.FC<{
  activeIndex: number;
  children: React.ReactNode;
}> = ({ activeIndex, children }) => {
  const styles = useThemedStyles(scrollStyles);
  const scrollRef = useRef<ScrollView>(null);
  const layouts = useRef<Record<number, { y: number; height: number }>>({});
  const viewport = useRef(0);
  const contentHeight = useRef(0);

  const setLayout = useCallback((index: number, y: number, height: number) => {
    layouts.current[index] = { y, height };
  }, []);

  useEffect(() => {
    const layout = layouts.current[activeIndex];
    const view = viewport.current;
    if (!layout || view === 0) {
      return;
    }
    const centered = layout.y - (view - layout.height) / 2;
    const max = Math.max(0, contentHeight.current - view);
    const y = Math.min(Math.max(0, centered), max);
    scrollRef.current?.scrollTo({ y, animated: true });
  }, [activeIndex]);

  const registry = useMemo(() => ({ setLayout }), [setLayout]);

  return (
    <ScrollRegistryContext.Provider value={registry}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
        focusable={false}
        onLayout={(e) => {
          viewport.current = e.nativeEvent.layout.height;
        }}
        onContentSizeChange={(_w, h) => {
          contentHeight.current = h;
        }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </ScrollRegistryContext.Provider>
  );
};

const scrollStyles = () =>
  StyleSheet.create({
    scroll: { flex: 1 },
    content: { paddingTop: 16, paddingBottom: 20 },
  });

/**
 * A settings block with its title stacked ABOVE the control and centred. When
 * active it gets a highlighted surface so the ←/→ target is obvious. Reports its
 * layout to the enclosing SettingsScrollView (via `index`) so it can be scrolled
 * fully into view when selected.
 */
export const Section: React.FC<{
  title: string;
  active: boolean;
  index?: number;
  onPress: () => void;
  children: React.ReactNode;
}> = ({ title, active, index, onPress, children }) => {
  const styles = useThemedStyles(sectionStyles);
  const registry = useContext(ScrollRegistryContext);
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      focusable={false}
      onPress={onPress}
      onLayout={(e: LayoutChangeEvent) => {
        if (registry && index !== undefined) {
          const { y, height } = e.nativeEvent.layout;
          registry.setLayout(index, y, height);
        }
      }}
      style={[styles.section, active && styles.sectionActive]}
    >
      <Text style={[styles.title, active && styles.titleActive]}>{title}</Text>
      <View style={styles.content}>{children}</View>
    </TouchableOpacity>
  );
};

const sectionStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    section: {
      alignItems: 'center',
      paddingVertical: 16,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    sectionActive: { backgroundColor: theme.surface },
    title: {
      color: theme.dim,
      fontSize: 14 * type.scale,
      letterSpacing: 3,
      marginBottom: 12,
      fontFamily: type.family,
    },
    titleActive: { color: theme.accent },
    content: { alignItems: 'center', justifyContent: 'center' },
  });

/**
 * A looping carousel: shows a window of options around the selected one. The
 * centre item is the selection and is rendered larger; neighbours are smaller
 * and dimmed. Flanked by ←/→ arrows. Window never duplicates an item.
 */
export function Carousel<T>({
  items,
  selectedIndex,
  renderItem,
  onPrev,
  onNext,
  big,
  small,
}: {
  items: T[];
  selectedIndex: number;
  renderItem: (item: T, selected: boolean, size: number) => React.ReactNode;
  onPrev: () => void;
  onNext: () => void;
  big: number;
  small: number;
}) {
  const styles = useThemedStyles(carouselStyles);
  const count = items.length;
  const half = Math.min(2, Math.floor((count - 1) / 2));

  const slots: number[] = [];
  for (let offset = -half; offset <= half; offset++) {
    slots.push(offset);
  }

  return (
    <View style={styles.row}>
      <TouchableOpacity hitSlop={HIT_SLOP} onPress={onPrev}>
        <Text style={styles.arrow}>←</Text>
      </TouchableOpacity>

      <View style={[styles.strip, { height: big + 8 }]}>
        {slots.map((offset) => {
          const index = ((selectedIndex + offset) % count + count) % count;
          const selected = offset === 0;
          const size = selected ? big : small;
          return (
            <View key={offset} style={[styles.slot, selected ? styles.slotOn : styles.slotOff]}>
              {renderItem(items[index], selected, size)}
            </View>
          );
        })}
      </View>

      <TouchableOpacity hitSlop={HIT_SLOP} onPress={onNext}>
        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>
    </View>
  );
}

const carouselStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    strip: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    slot: { marginHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
    slotOn: { opacity: 1 },
    slotOff: { opacity: 0.45 },
    arrow: {
      color: theme.accent,
      fontSize: 26 * type.scale,
      paddingHorizontal: 10,
      fontFamily: type.family,
    },
  });
