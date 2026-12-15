import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Speichert einen Export (z. B. JSON) als Datei und öffnet das Teilen-Menü (Dateien, Mail, AirDrop …). */
export async function shareFile(name: string, data: string) {
  const safe = name.replace(/[^\w.\-]/g, '_') || 'mampf-export.json';
  const file = new File(Paths.cache, safe);
  if (file.exists) file.delete();
  file.create();
  file.write(data);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Mampf-Export', UTI: 'public.json' });
  }
}
