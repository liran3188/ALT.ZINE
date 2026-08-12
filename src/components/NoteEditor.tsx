import React, { useEffect, useRef } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { Theme } from '../theme/themes';
import { Typography } from '../theme/typography';
import { useTheme } from '../theme/ThemeContext';
import { useThemedStyles } from '../theme/useThemedStyles';
import { ListFooter } from './ListFooter';

interface NoteEditorProps {
  text: string;
  onChangeText: (text: string) => void;
}

/**
 * Full-screen note editor. Owns its own focus lifecycle: it grabs the keyboard
 * on mount and releases it on unmount (i.e. when navigating away / saving).
 */
export const NoteEditor: React.FC<NoteEditorProps> = ({ text, onChangeText }) => {
  const styles = useThemedStyles(makeStyles);
  const { theme } = useTheme();
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const node = inputRef.current;
    const timer = setTimeout(() => node?.focus(), 100);
    return () => {
      clearTimeout(timer);
      node?.blur();
      Keyboard.dismiss();
    };
  }, []);

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        style={styles.input}
        multiline
        value={text}
        onChangeText={onChangeText}
        textAlignVertical="top"
        cursorColor={theme.accent}
        selectionColor={theme.accent}
        underlineColorAndroid="transparent"
      />
      <ListFooter text="Press BACK to save" />
    </View>
  );
};

const makeStyles = (theme: Theme, type: Typography) =>
  StyleSheet.create({
    container: { flex: 1 },
    input: {
      flex: 1,
      color: theme.text,
      fontSize: 18 * type.scale,
      padding: 20,
      textAlignVertical: 'top',
      fontFamily: type.family,
    },
  });
