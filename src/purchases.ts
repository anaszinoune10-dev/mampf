import { Linking, Platform } from 'react-native';
import Purchases, { LOG_LEVEL, PURCHASES_ERROR_CODE, type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { t } from './i18n';

// Pro-Abo über RevenueCat (verwaltet App-Store- und Google-Play-Abos).
// In RevenueCat: Entitlement "mampf_pro", Offering "default" mit den Paketen "$rc_annual" (34,99 €, 7 Tage gratis) und "$rc_monthly" (3,99 €).
const KEY = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_RC_IOS_KEY || '' : process.env.EXPO_PUBLIC_RC_ANDROID_KEY || '';
const ENTITLEMENT = 'mampf_pro';

export type ProState = {
  ready: boolean;
  active: boolean;
  until: string | null;
  willRenew: boolean;
  year: { price: string; trial: string | null } | null;
  month: { price: string } | null;
};

let pkgs: { year?: PurchasesPackage; month?: PurchasesPackage } = {};
let configured = false;
const NONE: ProState = { ready: false, active: false, until: null, willRenew: false, year: null, month: null };

export const purchasesEnabled = () => !!KEY;

function toState(info: CustomerInfo | null): ProState {
  const ent = info?.entitlements.active[ENTITLEMENT];
  const y = pkgs.year?.product;
  const intro = y?.introPrice;
  return {
    ready: true,
    active: !!ent,
    until: ent?.expirationDate || null,
    willRenew: !!ent?.willRenew,
    year: y ? { price: y.priceString, trial: intro && intro.price === 0 ? `${intro.periodNumberOfUnits} ${intro.periodUnit === 'DAY' ? 'Tage' : intro.periodUnit === 'WEEK' ? 'Wochen' : 'Monate'}` : null } : null,
    month: pkgs.month ? { price: pkgs.month.product.priceString } : null,
  };
}

/** Startet RevenueCat und meldet jede Änderung des Abo-Status. */
export async function initPurchases(onChange: (s: ProState) => void) {
  if (!KEY) return;
  if (!configured) {
    Purchases.setLogLevel(__DEV__ ? LOG_LEVEL.DEBUG : LOG_LEVEL.WARN);
    Purchases.configure({ apiKey: KEY });
    configured = true;
  }
  Purchases.addCustomerInfoUpdateListener((info) => onChange(toState(info)));
  try {
    const off = await Purchases.getOfferings();
    const cur = off.current;
    pkgs = { year: cur?.annual || undefined, month: cur?.monthly || undefined };
  } catch {}
  try {
    onChange(toState(await Purchases.getCustomerInfo()));
  } catch {
    onChange({ ...NONE, ready: true });
  }
}

/** Verknüpft Käufe mit dem Mampf-Konto, damit Pro auf jedem Gerät gilt. */
export async function linkUser(uid: string | null) {
  if (!configured) return;
  try {
    if (uid) await Purchases.logIn(uid);
    else if (!(await Purchases.isAnonymous())) await Purchases.logOut();
  } catch {}
}

/** Kauf starten. Rückgabe: Fehlermeldung für die Oberfläche oder null. */
export async function buy(plan: 'year' | 'month'): Promise<string | null> {
  if (!configured) return t('Käufe sind in dieser Testversion noch nicht eingerichtet.');
  const p = plan === 'year' ? pkgs.year : pkgs.month;
  if (!p) return t('Das Abo ist gerade nicht verfügbar. Bitte später erneut versuchen.');
  try {
    await Purchases.purchasePackage(p);
    return null;
  } catch (e: any) {
    if (e?.userCancelled || e?.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return '';
    return t('Der Kauf hat nicht geklappt. Es wurde nichts berechnet.');
  }
}

export async function restore(): Promise<string> {
  if (!configured) return t('Käufe sind in dieser Testversion noch nicht eingerichtet.');
  try {
    const info = await Purchases.restorePurchases();
    return info.entitlements.active[ENTITLEMENT] ? t('Pro ist wiederhergestellt.') : t('Kein aktives Pro-Abo gefunden.');
  } catch {
    return t('Wiederherstellen hat nicht geklappt. Bitte später erneut versuchen.');
  }
}

export function manageSubscription() {
  Linking.openURL(Platform.OS === 'ios' ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions').catch(() => {});
}
