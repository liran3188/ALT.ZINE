import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useThemedStyles } from '../theme/useThemedStyles';

interface ListFooterProps {
  text: string;
}

/** The de-emphasised, uppercase control hint pinned to the bottom of a screen. */
export const ListFooter: React.FC<ListFooterProps> = ({ text }) => {
  const styles = useThemedStyles(makeStyles);
  return <Text style={styles.hint}>{text}</Text>;
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    hint: {
      color: theme.dim,
      fontSize: 10 * type.scale,
      padding: 15,
      textAlign: 'center',
      letterSpacing: 1,
      textTransform: 'uppercase',
      fontFamily: type.family,
      backgroundColor: theme.bg,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
  });
