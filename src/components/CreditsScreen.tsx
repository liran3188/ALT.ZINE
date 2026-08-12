import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useThemedStyles } from '../theme/useThemedStyles';
import { ListFooter } from './ListFooter';

/** Static credits screen (HOME key 8). */
export const CreditsScreen: React.FC = () => {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.body}>
        <Text style={styles.credits}>Created By Fl0k1</Text>
      </View>
      <ListFooter text="Press BACK to return Home" />
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    container: { flex: 1 },
    body: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    credits: {
      color: theme.accent,
      fontSize: 24 * type.scale,
      letterSpacing: 2,
      fontFamily: type.family,
    },
  });
