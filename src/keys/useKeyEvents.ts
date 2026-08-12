import { useEffect, useRef } from 'react';
import { DeviceEventEmitter, Platform } from 'react-native';

import { AppState } from '../types';
import { Command, resolveKeyCommand } from './commandDispatcher';

/**
 * Subscribes to the native `onKeyDown` stream and forwards every hardware key
 * through the pure command dispatcher. Latest state and handler are read from
 * refs so the listener is attached once and never sees stale closures.
 */
export function useKeyEvents(state: AppState, runCommand: (command: Command) => void): void {
  const stateRef = useRef(state);
  stateRef.current = state;

  const runRef = useRef(runCommand);
  runRef.current = runCommand;

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return undefined;
    }
    const subscription = DeviceEventEmitter.addListener('onKeyDown', (keyName: string) => {
      const command = resolveKeyCommand(stateRef.current, keyName);
      if (command) {
        runRef.current(command);
      }
    });
    return () => subscription.remove();
  }, []);
}
