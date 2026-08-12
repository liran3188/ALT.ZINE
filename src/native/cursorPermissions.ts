import { Linking, Platform } from 'react-native';

/**
 * Opens the Android system screen where the user enables the Accessibility
 * service that powers the device-wide cursor. Enabling the service is the only
 * permission required — the overlay uses an accessibility overlay window, so no
 * separate "Display over other apps" grant is needed. Once enabled, the cursor
 * is toggled with the floating accessibility button.
 */
export async function openCursorPermissions(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  try {
    await Linking.sendIntent('android.settings.ACCESSIBILITY_SETTINGS');
  } catch {
    // Some OEM builds name the screen differently — fall back to app settings.
    try {
      await Linking.openSettings();
    } catch {
      // Nothing more we can do from JS; ignore.
    }
  }
}
