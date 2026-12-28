import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { t } from './i18n';

type Props = { visible: boolean; onResult: (jpegBase64: string | null) => void };

/** Kamera für den schnellen Weg vom Widget: ein Foto machen und direkt an den Coach geben. */
export function PhotoCapture({ visible, onResult }: Props) {
  const [perm, requestPerm] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const cam = useRef<CameraView | null>(null);

  useEffect(() => {
    if (!visible) return;
    setBusy(false);
    if (perm && !perm.granted && perm.canAskAgain) requestPerm();
  }, [visible, perm?.granted]);

  const shoot = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const p = await cam.current?.takePictureAsync({ base64: true, quality: 0.6 });
      onResult(p?.base64 || null);
    } catch {
      onResult(null);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => onResult(null)}>
      <View style={s.root}>
        {perm?.granted ? (
          <CameraView ref={cam} style={StyleSheet.absoluteFill} facing="back" />
        ) : (
          <View style={s.center}>
            <Text style={s.msg}>{t('Mampf braucht die Kamera, um dein Essen zu fotografieren.')}</Text>
            <Pressable style={s.btn} onPress={() => (perm && !perm.canAskAgain ? Linking.openSettings() : requestPerm())}>
              <Text style={s.btnT}>{t(perm && !perm.canAskAgain ? 'Einstellungen öffnen' : 'Kamera erlauben')}</Text>
            </Pressable>
          </View>
        )}
        <View style={s.bar}>
          <Pressable style={s.cancel} onPress={() => onResult(null)}>
            <Text style={s.cancelT}>{t('Abbrechen')}</Text>
          </Pressable>
          {perm?.granted && (
            <Pressable style={s.shutter} onPress={shoot} accessibilityLabel={t('Foto aufnehmen')}>
              {busy ? <ActivityIndicator color="#1d1d1b" /> : null}
            </Pressable>
          )}
          <View style={s.cancel} />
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
  bar: { position: 'absolute', left: 0, right: 0, bottom: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  cancel: { width: 100, alignItems: 'center' },
  cancelT: { color: '#fff', fontSize: 16, fontWeight: '700' },
  shutter: { width: 74, height: 74, borderRadius: 37, backgroundColor: '#FFCB2E', borderWidth: 5, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
