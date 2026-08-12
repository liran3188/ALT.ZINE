import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { KEY } from '../keys/keycodes';
import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useTheme } from '../theme/ThemeContext';
import { useThemedStyles } from '../theme/useThemedStyles';
import { Icon, IconName } from './Icon';

/**
 * The 3x3 numpad. Each tile maps to the same hardware key it mimics, so a tap
 * and the physical button flow through one shared handler.
 */
const GRID_DATA: { id: string; icon: IconName; key: string }[] = [
  { id: '1', icon: 'booksList', key: KEY.NUM_1 },
  { id: '2', icon: 'resumeBook', key: KEY.NUM_2 },
  { id: '3', icon: 'upload', key: KEY.NUM_3 },
  { id: '4', icon: 'notes', key: KEY.NUM_4 },
  { id: '5', icon: 'newNote', key: KEY.NUM_5 },
  { id: '6', icon: 'editNote', key: KEY.NUM_6 },
  { id: '7', icon: 'settings', key: KEY.NUM_7 },
  { id: '8', icon: 'cursor', key: KEY.NUM_8 },
  { id: '9', icon: 'credits', key: KEY.NUM_9 },
];

interface HomeGridProps {
  onKeyPress: (key: string) => void;
}

export const HomeGrid: React.FC<HomeGridProps> = ({ onKeyPress }) => {
  const styles = useThemedStyles(makeStyles);
  const { theme, typography } = useTheme();
  return (
    <View style={styles.gridWrapper}>
      <View style={styles.gridContainer}>
        {GRID_DATA.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.gridItem}
            activeOpacity={0.7}
            onPress={() => onKeyPress(item.key)}
          >
            <Text style={styles.gridId}>{item.id}</Text>
            <Icon name={item.icon} size={34 * typography.scale} color={theme.accent} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    gridWrapper: { flex: 1, justifyContent: 'center', padding: 10 },
    gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    gridItem: {
      width: '31%',
      aspectRatio: 1,
      backgroundColor: theme.surface,
      marginBottom: '3%',
      borderRadius: 4,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
    },
    gridId: {
      color: theme.dim,
      fontSize: 10 * type.scale,
      position: 'absolute',
      top: 5,
      left: 8,
      fontFamily: type.family,
    },
  });
