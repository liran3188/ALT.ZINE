import React, { useCallback, useEffect } from 'react';
import { BackHandler, StatusBar, StyleSheet, View } from 'react-native';

import { Header } from './components/Header';
import { ScreenRouter } from './components/ScreenRouter';
import { Command, resolveKeyCommand } from './keys/commandDispatcher';
import { useKeyEvents } from './keys/useKeyEvents';
import { FilePicker } from './native/FilePicker';
import { openCursorPermissions } from './native/cursorPermissions';
import { applyCursorConfig } from './native/cursorBridge';
import { useBookUpload } from './native/useBookUpload';
import { useAppState } from './state/AppContext';
import { useTheme } from './theme/ThemeContext';

/**
 * Top-level shell: owns the command runner that turns dispatcher output into
 * effects (reducer dispatch, native file picker, app exit, theme/font changes),
 * and wires the native key + book-upload event streams.
 */
export const AppShell: React.FC = () => {
  const { state, dispatch } = useAppState();
  const { theme, cycleColor, cycleMode, cycleFont } = useTheme();

  const runCommand = useCallback(
    (command: Command) => {
      switch (command.type) {
        case 'ACTION':
          dispatch(command.action);
          break;
        case 'PICK_FILE':
          FilePicker.pick();
          break;
        case 'EXIT_APP':
          BackHandler.exitApp();
          break;
        case 'COLOR_CYCLE':
          cycleColor(command.dir);
          break;
        case 'MODE_CYCLE':
          cycleMode(command.dir);
          break;
        case 'FONT_CYCLE':
          cycleFont(command.dir);
          break;
        case 'OPEN_CURSOR_PERMISSIONS':
          openCursorPermissions();
          break;
      }
    },
    [dispatch, cycleColor, cycleMode, cycleFont],
  );

  // Shared entry point for touch surfaces (HOME grid) so taps and hardware keys
  // resolve through the exact same logic.
  const pressKey = useCallback(
    (key: string) => {
      const command = resolveKeyCommand(state, key);
      if (command) {
        runCommand(command);
      }
    },
    [state, runCommand],
  );

  useKeyEvents(state, runCommand);
  useBookUpload(dispatch);

  // Keep the native cursor overlay in sync with the saved cursor preferences.
  useEffect(() => {
    if (state.hydrated) {
      applyCursorConfig(state.cursor);
    }
  }, [state.hydrated, state.cursor]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar
        barStyle={theme.mode === 'light' ? 'dark-content' : 'light-content'}
        backgroundColor={theme.bg}
      />
      <Header />
      <View style={styles.main}>
        <ScreenRouter onKeyPress={pressKey} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  main: { flex: 1 },
});
