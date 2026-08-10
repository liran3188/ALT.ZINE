import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useThemedStyles } from '../theme/useThemedStyles';

/** Fixed app title bar. */
export const Header: React.FC = () => {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.header}>
      <Text style={styles.title}>ALT.ZINE</Text>
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    header: {
      paddingTop: 50,
      paddingBottom: 20,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.divider,
    },
    title: {
      color: theme.text,
      fontSize: 28 * type.scale,
      fontFamily: type.family,
      letterSpacing: 6,
    },
  });
