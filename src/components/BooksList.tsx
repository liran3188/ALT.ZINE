import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Book } from '../types';
import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useThemedStyles } from '../theme/useThemedStyles';
import { ListFooter } from './ListFooter';

interface BooksListProps {
  books: Book[];
  selectedIndex: number;
}

export const BooksList: React.FC<BooksListProps> = ({ books, selectedIndex }) => {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <FlatList
        data={books}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <View style={[styles.row, index === selectedIndex && styles.rowSelected]}>
            <Text style={styles.text} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.progress}>
              {item.currentSegment >= item.totalSegments - 1
                ? 'COMPLETED'
                : `SEG ${item.currentSegment + 1} / ${item.totalSegments}`}
            </Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>NO BOOKS. PRESS 3 TO UPLOAD.</Text>}
      />
      <ListFooter text="↑↓ NAV | ENTER: READ | BACK: HOME" />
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
    progress: {
      color: theme.accent,
      fontSize: 10 * type.scale,
      fontFamily: type.family,
    },
    empty: {
      color: theme.faint,
      textAlign: 'center',
      marginTop: 100,
      fontSize: 16 * type.scale,
      fontFamily: type.family,
    },
  });
