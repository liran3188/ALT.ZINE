import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Book } from '../types';
import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useThemedStyles } from '../theme/useThemedStyles';

interface ReaderProps {
  book: Book;
}

export const Reader: React.FC<ReaderProps> = ({ book }) => {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.body}>
        <Text style={styles.segment}>{book.segments[book.currentSegment]}</Text>
      </View>
      <View style={styles.footer}>
        <Text style={styles.progress}>
          {book.currentSegment + 1} / {book.totalSegments}
        </Text>
      </View>
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    container: { flex: 1 },
    body: { flex: 1, justifyContent: 'flex-start', padding: 25, paddingTop: 40 },
    segment: {
      color: theme.read,
      fontSize: 16 * type.scale,
      lineHeight: 24 * type.scale,
      textAlign: 'left',
      fontFamily: type.family,
    },
    footer: {
      padding: 15,
      borderTopWidth: 1,
      borderTopColor: theme.surface,
      alignItems: 'center',
    },
    progress: {
      color: theme.dim,
      fontSize: 10 * type.scale,
      letterSpacing: 2,
      fontFamily: type.family,
    },
  });
