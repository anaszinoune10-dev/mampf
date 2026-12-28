import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import type { Session } from '@supabase/supabase-js';
import { linkWait, sendLoginLink, supabase } from './supabase';
import { t } from './i18n';

// Bis ein eigener Mail-Dienst eingerichtet ist, enthält die E-Mail nur einen Link und keinen Code.
const MAIL_CODE = process.env.EXPO_PUBLIC_MAIL_CODE === '1';

type Props = { visible: boolean; session: Session | null; onClose: () => void };

/** Anmelden per E-Mail-Code oder „Mit Apple anmelden“, Abmelden und Konto löschen. */
export function AccountSheet({ visible, session, onClose }: Props) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [apple, setApple] = useState(false);

  useEffect(() => {
    if (visible) {
      setMsg('');
      setCode('');
      setStep('email');
    }
    if (Platform.OS === 'ios' && process.env.EXPO_PUBLIC_NO_APPLE !== '1') AppleAuthentication.isAvailableAsync().then(setApple).catch(() => setApple(false));
  }, [visible]);

  // Countdown, bis ein neuer Link angefordert werden darf.
  useEffect(() => {
    if (!wait) return;
    const t = setTimeout(() => setWait(linkWait()), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMsg('');
    try {
      await fn();
    } catch (e: any) {
      if (e?.code !== 'ERR_REQUEST_CANCELED') setMsg(e?.message ? t('Das hat nicht geklappt: {0}', e.message) : t('Das hat nicht geklappt. Bitte versuch es noch einmal.'));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      const mail = email.trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(mail)) throw new Error(t('Bitte gib eine gültige E-Mail-Adresse ein.'));
      const r = await sendLoginLink(mail);
      setWait(linkWait());
      setStep('code');
      const what = t(MAIL_CODE ? 'einen Code' : 'einen Link');
      const how = MAIL_CODE ? '' : t(' Öffne die E-Mail auf diesem Handy und tippe auf den Link. Fragt Safari „In Mampf öffnen?“, tippe auf „Öffnen“. Keine E-Mail da? Schau auch im Spam-Ordner nach.');
      setMsg(
        r === 'sent'
          ? t('Wir haben dir {0} an {1} geschickt.{2}', what, mail, how)
          : r === 'unsure'
            ? t('Deine Verbindung war kurz weg. Die E-Mail an {0} ist wahrscheinlich trotzdem unterwegs.{1}', mail, how)
            : t('Du hast gerade erst {0} angefordert. Bitte schau zuerst in dein Postfach.{1}', what, how),
      );
    });

  const verify = () =>
    run(async () => {
      const { error } = await supabase!.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: 'email' });
      if (error) throw new Error(t('Der Code stimmt nicht oder ist abgelaufen.'));
      onClose();
    });

  const signInApple = () =>
    run(async () => {
      const cred = await AppleAuthentication.signInAsync({
        requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      });
      if (!cred.identityToken) throw new Error(t('Apple hat keine Anmeldung geliefert.'));
      const { error } = await supabase!.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken });
      if (error) throw error;
      onClose();
    });

  const signOut = () =>
    run(async () => {
      await supabase!.auth.signOut();
      onClose();
    });

  const deleteAccount = () =>
    Alert.alert(
      t('Konto wirklich löschen?'),
      t('Dein Konto und alle gesicherten Daten werden endgültig gelöscht. Die Daten auf diesem Handy bleiben, bis du sie unter „Alle Daten löschen“ entfernst.'),
      [
        { text: t('Abbrechen'), style: 'cancel' },
        {
          text: t('Endgültig löschen'),
          style: 'destructive',
          onPress: () =>
            run(async () => {
              const { error } = await supabase!.functions.invoke('delete-account', { method: 'POST' });
              if (error) throw new Error(t('Löschen fehlgeschlagen. Bitte später erneut versuchen.'));
              await supabase!.auth.signOut();
              onClose();
            }),
        },
      ],
    );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.head}>
          <Text style={s.title}>{t('Mampf-Konto')}</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={s.close}>{t('Fertig')}</Text>
          </Pressable>
        </View>

        {!supabase ? (
          <Text style={s.note}>{t('Konten sind in dieser Testversion noch nicht eingerichtet. Deine Daten bleiben auf diesem Handy.')}</Text>
        ) : session ? (
          <View>
            <Text style={s.note}>{t('Angemeldet als {0}. Deine Daten werden automatisch gesichert und sind auf jedem Handy da, auf dem du dich anmeldest.', session.user.email || t('Apple-Konto'))}</Text>
            <Pressable style={[s.btn, s.ghost]} onPress={signOut} disabled={busy}>
              <Text style={s.ghostT}>{t('Abmelden')}</Text>
            </Pressable>
            <Pressable style={[s.btn, s.ghost, s.danger]} onPress={deleteAccount} disabled={busy}>
              <Text style={[s.ghostT, s.dangerT]}>{t('Konto löschen')}</Text>
            </Pressable>
          </View>
        ) : (
          <View>
            <Text style={s.note}>{t('Mit einem Konto sind deine Daten gesichert und auf jedem Handy da. Kein Passwort nötig: Du bekommst {0} per E-Mail.', t(MAIL_CODE ? 'einen Code' : 'einen Anmelde-Link'))}</Text>
            {step === 'email' ? (
              <>
                <TextInput
                  style={s.input}
                  placeholder={t('deine@email.de')}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  returnKeyType="send"
                  onSubmitEditing={sendCode}
                />
                <Pressable style={s.btn} onPress={sendCode} disabled={busy}>
                  <Text style={s.btnT}>{t(MAIL_CODE ? 'Code per E-Mail senden' : 'Link per E-Mail senden')}</Text>
                </Pressable>
              </>
            ) : (
              <>
                {MAIL_CODE && <TextInput
                  style={[s.input, s.code]}
                  placeholder={t('Code')}
                  value={code}
                  onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 8))}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  autoComplete="one-time-code"
                  onSubmitEditing={verify}
                />}
                {MAIL_CODE && <Pressable style={s.btn} onPress={verify} disabled={busy || code.length < 6}>
                  <Text style={s.btnT}>{t('Anmelden')}</Text>
                </Pressable>}
                <Pressable onPress={sendCode} style={s.link} disabled={busy || wait > 0}>
                  <Text style={[s.linkT, wait > 0 && { opacity: 0.5 }]}>{wait > 0 ? t('Nochmal senden in {0} s', wait) : t('E-Mail nochmal senden')}</Text>
                </Pressable>
                <Pressable onPress={() => { setStep('email'); setMsg(''); }} style={s.link}>
                  <Text style={s.linkT}>{t('Andere E-Mail-Adresse')}</Text>
                </Pressable>
              </>
            )}
            {apple && step === 'email' && (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={14}
                style={s.apple}
                onPress={signInApple}
              />
            )}
          </View>
        )}
        {busy && <ActivityIndicator style={{ marginTop: 16 }} color="#1d1d1b" />}
        {!!msg && <Text style={s.msg}>{msg}</Text>}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff', padding: 22 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 24, fontWeight: '800', color: '#1d1d1b' },
  close: { fontSize: 17, fontWeight: '600', color: '#1d1d1b' },
  note: { fontSize: 15, color: '#55524a', lineHeight: 21, marginBottom: 16 },
  input: { borderWidth: 2, borderColor: '#ece8df', borderRadius: 14, padding: 14, fontSize: 17, marginBottom: 12, color: '#1d1d1b' },
  code: { fontSize: 26, letterSpacing: 6, textAlign: 'center' },
  btn: { backgroundColor: '#FFCB2E', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 10 },
  btnT: { fontSize: 17, fontWeight: '700', color: '#1d1d1b' },
  ghost: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#ece8df' },
  ghostT: { fontSize: 17, fontWeight: '700', color: '#1d1d1b' },
  danger: { borderColor: '#e2b0a8' },
  dangerT: { color: '#c0392b' },
  apple: { height: 52, marginTop: 6 },
  link: { alignItems: 'center', padding: 8 },
  linkT: { color: '#55524a', fontSize: 15, textDecorationLine: 'underline' },
  msg: { marginTop: 14, fontSize: 15, color: '#1d1d1b', lineHeight: 21 },
});
