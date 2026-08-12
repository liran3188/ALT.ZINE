import { NativeModules } from 'react-native';

interface FilePickerModuleType {
  /** Opens the system document picker (text / epub). Result arrives via the
   * `onBookUploaded` device event handled by {@link useBookUpload}. */
  pickFile: () => void;
}

const { FilePickerModule } = NativeModules as {
  FilePickerModule?: FilePickerModuleType;
};

export const FilePicker = {
  pick(): void {
    FilePickerModule?.pickFile();
  },
};
