import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';

// Version der mitgelieferten Web-Oberfläche. Bei jeder Änderung an assets/www erhöhen,
// damit die Dateien beim nächsten Start neu kopiert werden.
export const WWW_VERSION = '2026-12-28.10';

const FILES: [number, string][] = [
  [require('../assets/www/index.html'), 'index.html'],
  [require('../assets/www/foods.mdb'), 'foods.json'],
  [require('../assets/www/foods2.mdb'), 'foods2.json'],
  [require('../assets/www/i18n.mdb'), 'i18n.json'],
];

/** Kopiert index.html und die Datenbanken in den Dokumentordner und gibt den Ordner zurück. */
export async function prepareWww(): Promise<Directory> {
  const dir = new Directory(Paths.document, 'www');
  const stamp = new File(dir, '.version');
  if (dir.exists && stamp.exists && stamp.textSync() === WWW_VERSION) return dir;
  if (dir.exists) dir.delete();
  dir.create({ intermediates: true });
  for (const [mod, name] of FILES) {
    const asset = Asset.fromModule(mod);
    await asset.downloadAsync();
    if (!asset.localUri) throw new Error('Asset fehlt: ' + name);
    await new File(asset.localUri).copy(new File(dir, name));
  }
  stamp.write(WWW_VERSION);
  return dir;
}
