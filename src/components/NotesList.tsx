import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Note } from '../types';
import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useTheme } from '../theme/ThemeContext';
import { useThemedStyles } from '../theme/useThemedStyles';
import { Icon } from './Icon';
import { ListFooter } from './ListFooter';

interface NotesListProps {
  notes: Note[];
  selectedIndex: number;
}

export const NotesList: React.FC<NotesListProps> = ({ notes, selectedIndex }) => {
  const styles = useThemedStyles(makeStyles);
  const { theme, typography } = useTheme();
  const iconSize = 20 * typography.scale;
  return (
    <View style={styles.container}>
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          const isSelected = index === selectedIndex;
          return (
            <View style={[styles.row, isSelected && styles.rowSelected]}>
              <Icon
                name="delete"
                size={iconSize}
                color={isSelected ? theme.danger : theme.faint}
                style={styles.icon}
              />
              <View style={styles.divider} />
              <Text style={styles.text} numberOfLines={1}>
                {item.text.split('\n')[0]}
              </Text>
              <View style={styles.divider} />
              <Icon
                name="editNote"
                size={iconSize}
                color={isSelected ? theme.accent : theme.faint}
                style={styles.icon}
              />
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>NO NOTES</Text>}
      />
      <ListFooter text="↑↓ NAV | → EDIT | ← DEL | BACK: HOME" />
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    container: { flex: 1 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: theme.surface,
    },
    rowSelected: { backgroundColor: theme.surface, borderColor: theme.accent },
    text: {
      flex: 1,
      color: theme.text,
      fontSize: 16 * type.scale,
      paddingHorizontal: 10,
      fontFamily: type.family,
    },
    icon: {
      paddingHorizontal: 15,
    },
    divider: { width: 1, height: 20, backgroundColor: theme.border },
    empty: {
      color: theme.faint,
      textAlign: 'center',
      marginTop: 100,
      fontSize: 16 * type.scale,
      fontFamily: type.family,
    },
  });
