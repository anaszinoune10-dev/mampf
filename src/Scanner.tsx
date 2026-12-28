import { useEffect, useRef, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { t } from './i18n';

type Props = { visible: boolean; onResult: (code: string | null) => void };

/** Vollbild-Kamera, die EAN/UPC-Barcodes von Lebensmitteln liest. */
export function Scanner({ visible, onResult }: Props) {
  const [perm, requestPerm] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    if (!visible) return;
    done.current = false;
    setTorch(false);
    if (perm && !perm.granted && perm.canAskAgain) requestPerm();
  }, [visible]);

  const onScan = (r: BarcodeScanningResult) => {
    if (done.current) return;
    const code = (r.data || '').replace(/\D/g, '');
    if (code.length < 8) return;
    done.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onResult(code);
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => onResult(null)}>
      <View style={s.root}>
        {perm?.granted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
            onBarcodeScanned={onScan}
          />
        ) : (
          <View style={s.center}>
            <Text style={s.msg}>
              {perm && !perm.canAskAgain
                ? t('Mampf darf die Kamera nicht nutzen. Erlaube den Zugriff in den Einstellungen, um Barcodes zu scannen.')
                : t('Mampf braucht die Kamera, um den Barcode zu lesen.')}
            </Text>
            <Pressable style={s.btn} onPress={() => (perm && !perm.canAskAgain ? Linking.openSettings() : requestPerm())}>
              <Text style={s.btnT}>{t(perm && !perm.canAskAgain ? 'Einstellungen öffnen' : 'Kamera erlauben')}</Text>
            </Pressable>
          </View>
        )}
        {perm?.granted && (
          <View pointerEvents="none" style={s.overlay}>
            <View style={s.frame} />
            <Text style={s.hint}>{t('Halte den Barcode in den Rahmen')}</Text>
          </View>
        )}
        <View style={s.bar}>
          <Pressable style={s.barBtn} onPress={() => onResult(null)}>
            <Text style={s.barT}>{t('Abbrechen')}</Text>
          </Pressable>
          {perm?.granted && (
            <Pressable style={s.barBtn} onPress={() => setTorch((t) => !t)}>
              <Text style={s.barT}>{torch ? 'Licht aus' : 'Licht an'}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, backgroundColor: '#FFCB2E' },
  msg: { fontSize: 17, textAlign: 'center', color: '#1d1d1b', marginBottom: 18, lineHeight: 24 },
  btn: { backgroundColor: '#1d1d1b', paddingVertical: 14, paddingHorizontal: 22, borderRadius: 14 },
  btnT: { color: '#fff', fontSize: 16, fontWeight: '700' },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  frame: { width: '78%', height: 170, borderWidth: 3, borderColor: '#FFCB2E', borderRadius: 18 },
  hint: { color: '#fff', marginTop: 16, fontSize: 16, fontWeight: '600' },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 40, flexDirection: 'row', justifyContent: 'space-evenly' },
  barBtn: { backgroundColor: 'rgba(0,0,0,0.6)', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 24 },
  barT: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
