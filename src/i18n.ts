import { getState } from './storage';

// Texte der nativen Teile (Konto, Kamera, Hinweise). Deutsch ist der Ausgangstext,
// die Sprache folgt der Wahl in Profil → Konto (localStorage "mampf:lang") oder dem iPhone.
export const LANGS = ['de', 'en', 'zh', 'es', 'fr', 'pt'] as const;
export type Lang = (typeof LANGS)[number];

export function lang(): Lang {
  const v = getState().data['mampf:lang'];
  if (v && v !== 'auto' && (LANGS as readonly string[]).includes(v)) return v as Lang;
  let loc = 'de';
  try {
    loc = Intl.DateTimeFormat().resolvedOptions().locale || 'de';
  } catch {}
  const l = loc.slice(0, 2).toLowerCase();
  return (LANGS as readonly string[]).includes(l) ? (l as Lang) : 'en';
}

// [en, zh, es, fr, pt]
const D: Record<string, [string, string, string, string, string]> = {
  'Das hat nicht geklappt: {0}': ['That didn’t work: {0}', '没有成功：{0}', 'No ha funcionado: {0}', 'Ça n’a pas marché : {0}', 'Não deu certo: {0}'],
  'Das hat nicht geklappt. Bitte versuch es noch einmal.': ['That didn’t work. Please try again.', '没有成功，请重试。', 'No ha funcionado. Inténtalo de nuevo.', 'Ça n’a pas marché. Réessaie.', 'Não deu certo. Tente de novo.'],
  'Bitte gib eine gültige E-Mail-Adresse ein.': ['Please enter a valid email address.', '请输入有效的邮箱地址。', 'Introduce un correo electrónico válido.', 'Saisis une adresse e-mail valide.', 'Digite um e-mail válido.'],
  'einen Code': ['a code', '验证码', 'un código', 'un code', 'um código'],
  'einen Link': ['a link', '链接', 'un enlace', 'un lien', 'um link'],
  'einen Anmelde-Link': ['a sign-in link', '登录链接', 'un enlace de acceso', 'un lien de connexion', 'um link de acesso'],
  ' Öffne die E-Mail auf diesem Handy und tippe auf den Link. Fragt Safari „In Mampf öffnen?“, tippe auf „Öffnen“. Keine E-Mail da? Schau auch im Spam-Ordner nach.': [
    ' Open the email on this phone and tap the link. If Safari asks “Open in Mampf?”, tap “Open”. No email? Check your spam folder too.',
    ' 请在这部手机上打开邮件并点击链接。如果 Safari 询问“在 Mampf 中打开？”，请点“打开”。没收到邮件？也请查看垃圾邮件文件夹。',
    ' Abre el correo en este móvil y toca el enlace. Si Safari pregunta «¿Abrir en Mampf?», toca «Abrir». ¿No llega? Mira también en spam.',
    ' Ouvre l’e-mail sur ce téléphone et touche le lien. Si Safari demande « Ouvrir dans Mampf ? », touche « Ouvrir ». Pas d’e-mail ? Regarde aussi dans les spams.',
    ' Abra o e-mail neste celular e toque no link. Se o Safari perguntar “Abrir no Mampf?”, toque em “Abrir”. Não chegou? Veja também o spam.',
  ],
  'Wir haben dir {0} an {1} geschickt.{2}': ['We’ve sent {0} to {1}.{2}', '我们已将{0}发送到 {1}。{2}', 'Te hemos enviado {0} a {1}.{2}', 'Nous t’avons envoyé {0} à {1}.{2}', 'Enviamos {0} para {1}.{2}'],
  'Deine Verbindung war kurz weg. Die E-Mail an {0} ist wahrscheinlich trotzdem unterwegs.{1}': [
    'Your connection dropped for a moment. The email to {0} is probably on its way anyway.{1}',
    '网络刚才断了一下。发往 {0} 的邮件可能仍在路上。{1}',
    'Tu conexión se cortó un momento. El correo a {0} probablemente ya va de camino.{1}',
    'Ta connexion a coupé un instant. L’e-mail à {0} est sans doute quand même en route.{1}',
    'Sua conexão caiu por um instante. O e-mail para {0} provavelmente está a caminho mesmo assim.{1}',
  ],
  'Du hast gerade erst {0} angefordert. Bitte schau zuerst in dein Postfach.{1}': [
    'You just requested {0}. Please check your inbox first.{1}',
    '你刚刚已申请{0}。请先查看收件箱。{1}',
    'Acabas de pedir {0}. Mira primero tu bandeja de entrada.{1}',
    'Tu viens de demander {0}. Regarde d’abord ta boîte de réception.{1}',
    'Você acabou de pedir {0}. Veja primeiro sua caixa de entrada.{1}',
  ],
  'Der Code stimmt nicht oder ist abgelaufen.': ['The code is wrong or has expired.', '验证码错误或已过期。', 'El código no es correcto o ha caducado.', 'Le code est faux ou a expiré.', 'O código está errado ou expirou.'],
  'Apple hat keine Anmeldung geliefert.': ['Apple didn’t return a sign-in.', 'Apple 未返回登录信息。', 'Apple no ha devuelto un inicio de sesión.', 'Apple n’a pas renvoyé de connexion.', 'A Apple não retornou um login.'],
  'Konto wirklich löschen?': ['Really delete account?', '确定删除账户？', '¿Seguro que quieres borrar la cuenta?', 'Vraiment supprimer le compte ?', 'Excluir a conta mesmo?'],
  'Dein Konto und alle gesicherten Daten werden endgültig gelöscht. Die Daten auf diesem Handy bleiben, bis du sie unter „Alle Daten löschen“ entfernst.': [
    'Your account and all backed-up data will be deleted permanently. The data on this phone stays until you remove it under “Delete all data”.',
    '你的账户和所有已备份的数据将被永久删除。这部手机上的数据会保留，直到你在“删除所有数据”中移除。',
    'Tu cuenta y todos los datos guardados se borrarán definitivamente. Los datos de este móvil se quedan hasta que los quites en «Borrar todos los datos».',
    'Ton compte et toutes les données sauvegardées seront supprimés définitivement. Les données de ce téléphone restent jusqu’à ce que tu les effaces via « Supprimer toutes les données ».',
    'Sua conta e todos os dados salvos serão excluídos definitivamente. Os dados deste celular ficam até você removê-los em “Excluir todos os dados”.',
  ],
  'Abbrechen': ['Cancel', '取消', 'Cancelar', 'Annuler', 'Cancelar'],
  'Endgültig löschen': ['Delete permanently', '永久删除', 'Borrar definitivamente', 'Supprimer définitivement', 'Excluir definitivamente'],
  'Löschen fehlgeschlagen. Bitte später erneut versuchen.': ['Deleting failed. Please try again later.', '删除失败，请稍后再试。', 'No se pudo borrar. Inténtalo más tarde.', 'La suppression a échoué. Réessaie plus tard.', 'Não foi possível excluir. Tente mais tarde.'],
  'Mampf-Konto': ['Mampf account', 'Mampf 账户', 'Cuenta de Mampf', 'Compte Mampf', 'Conta do Mampf'],
  'Fertig': ['Done', '完成', 'Listo', 'OK', 'Pronto'],
  'Konten sind in dieser Testversion noch nicht eingerichtet. Deine Daten bleiben auf diesem Handy.': [
    'Accounts aren’t set up in this test version yet. Your data stays on this phone.',
    '此测试版尚未开放账户。你的数据保存在这部手机上。',
    'Las cuentas aún no están disponibles en esta versión de prueba. Tus datos se quedan en este móvil.',
    'Les comptes ne sont pas encore disponibles dans cette version de test. Tes données restent sur ce téléphone.',
    'As contas ainda não estão disponíveis nesta versão de teste. Seus dados ficam neste celular.',
  ],
  'Apple-Konto': ['Apple account', 'Apple 账户', 'cuenta de Apple', 'compte Apple', 'conta Apple'],
  'Angemeldet als {0}. Deine Daten werden automatisch gesichert und sind auf jedem Handy da, auf dem du dich anmeldest.': [
    'Signed in as {0}. Your data is backed up automatically and available on every phone you sign in on.',
    '已登录：{0}。你的数据会自动备份，在你登录的每部手机上都能使用。',
    'Sesión iniciada como {0}. Tus datos se guardan automáticamente y están en cada móvil en el que inicies sesión.',
    'Connecté en tant que {0}. Tes données sont sauvegardées automatiquement et disponibles sur chaque téléphone où tu te connectes.',
    'Conectado como {0}. Seus dados são salvos automaticamente e ficam disponíveis em todo celular em que você entrar.',
  ],
  'Abmelden': ['Sign out', '退出登录', 'Cerrar sesión', 'Se déconnecter', 'Sair'],
  'Konto löschen': ['Delete account', '删除账户', 'Borrar cuenta', 'Supprimer le compte', 'Excluir conta'],
  'Mit einem Konto sind deine Daten gesichert und auf jedem Handy da. Kein Passwort nötig: Du bekommst {0} per E-Mail.': [
    'With an account, your data is backed up and available on every phone. No password needed: you’ll get {0} by email.',
    '有了账户，你的数据会被备份，在每部手机上都能使用。无需密码：我们会通过邮件发送{0}。',
    'Con una cuenta, tus datos están a salvo y en cada móvil. Sin contraseña: recibirás {0} por correo.',
    'Avec un compte, tes données sont sauvegardées et disponibles sur chaque téléphone. Pas besoin de mot de passe : tu reçois {0} par e-mail.',
    'Com uma conta, seus dados ficam salvos e disponíveis em todo celular. Sem senha: você recebe {0} por e-mail.',
  ],
  'deine@email.de': ['you@email.com', 'you@email.com', 'tu@correo.com', 'toi@email.fr', 'voce@email.com'],
  'Code per E-Mail senden': ['Send code by email', '通过邮件发送验证码', 'Enviar código por correo', 'Envoyer le code par e-mail', 'Enviar código por e-mail'],
  'Link per E-Mail senden': ['Send link by email', '通过邮件发送链接', 'Enviar enlace por correo', 'Envoyer le lien par e-mail', 'Enviar link por e-mail'],
  'Code': ['Code', '验证码', 'Código', 'Code', 'Código'],
  'Anmelden': ['Sign in', '登录', 'Iniciar sesión', 'Se connecter', 'Entrar'],
  'Nochmal senden in {0} s': ['Send again in {0} s', '{0} 秒后可重新发送', 'Reenviar en {0} s', 'Renvoyer dans {0} s', 'Reenviar em {0} s'],
  'E-Mail nochmal senden': ['Send email again', '重新发送邮件', 'Reenviar correo', 'Renvoyer l’e-mail', 'Reenviar e-mail'],
  'Andere E-Mail-Adresse': ['Different email address', '使用其他邮箱', 'Otro correo', 'Autre adresse e-mail', 'Outro e-mail'],
  'Mampf darf die Kamera nicht nutzen. Erlaube den Zugriff in den Einstellungen, um Barcodes zu scannen.': [
    'Mampf isn’t allowed to use the camera. Allow access in Settings to scan barcodes.',
    'Mampf 无权使用相机。请在“设置”中允许访问以扫描条形码。',
    'Mampf no puede usar la cámara. Permite el acceso en Ajustes para escanear códigos de barras.',
    'Mampf n’a pas accès à l’appareil photo. Autorise l’accès dans Réglages pour scanner les codes-barres.',
    'O Mampf não pode usar a câmera. Permita o acesso nos Ajustes para escanear códigos de barras.',
  ],
  'Mampf braucht die Kamera, um den Barcode zu lesen.': ['Mampf needs the camera to read the barcode.', 'Mampf 需要相机来读取条形码。', 'Mampf necesita la cámara para leer el código de barras.', 'Mampf a besoin de l’appareil photo pour lire le code-barres.', 'O Mampf precisa da câmera para ler o código de barras.'],
  'Mampf braucht die Kamera, um dein Essen zu fotografieren.': ['Mampf needs the camera to photograph your food.', 'Mampf 需要相机来拍摄你的食物。', 'Mampf necesita la cámara para fotografiar tu comida.', 'Mampf a besoin de l’appareil photo pour photographier ton repas.', 'O Mampf precisa da câmera para fotografar sua comida.'],
  'Einstellungen öffnen': ['Open Settings', '打开设置', 'Abrir Ajustes', 'Ouvrir Réglages', 'Abrir Ajustes'],
  'Kamera erlauben': ['Allow camera', '允许使用相机', 'Permitir cámara', 'Autoriser l’appareil photo', 'Permitir câmera'],
  'Halte den Barcode in den Rahmen': ['Hold the barcode inside the frame', '将条形码对准框内', 'Coloca el código de barras dentro del marco', 'Place le code-barres dans le cadre', 'Posicione o código de barras no quadro'],
  'Foto aufnehmen': ['Take photo', '拍照', 'Hacer foto', 'Prendre une photo', 'Tirar foto'],
  'Mampf konnte nicht starten: {0}': ['Mampf couldn’t start: {0}', 'Mampf 无法启动：{0}', 'Mampf no ha podido iniciarse: {0}', 'Mampf n’a pas pu démarrer : {0}', 'O Mampf não conseguiu iniciar: {0}'],
  'Anmelden hat nicht geklappt. Bitte prüfe dein Internet und fordere einen neuen Link an.': [
    'Signing in didn’t work. Please check your internet and request a new link.',
    '登录失败。请检查网络并重新申请链接。',
    'No se pudo iniciar sesión. Revisa tu conexión y pide un enlace nuevo.',
    'La connexion n’a pas marché. Vérifie ta connexion Internet et demande un nouveau lien.',
    'Não foi possível entrar. Verifique sua internet e peça um novo link.',
  ],
  'Willkommen!': ['Welcome!', '欢迎！', '¡Bienvenido!', 'Bienvenue !', 'Bem-vindo!'],
  'Hoppla': ['Oops', '哎呀', 'Vaya', 'Oups', 'Opa'],
  'Gerade wurden zu viele E-Mails verschickt. Bitte versuch es in einer Stunde noch einmal.': [
    'Too many emails have been sent just now. Please try again in an hour.',
    '刚才发送的邮件太多了，请一小时后再试。',
    'Se han enviado demasiados correos. Inténtalo de nuevo dentro de una hora.',
    'Trop d’e-mails ont été envoyés. Réessaie dans une heure.',
    'Foram enviados e-mails demais agora. Tente de novo em uma hora.',
  ],
  'Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an.': [
    'The link has expired or was already used. Please request a new one.',
    '链接已过期或已被使用。请重新申请。',
    'El enlace ha caducado o ya se ha usado. Pide uno nuevo.',
    'Le lien a expiré ou a déjà été utilisé. Demandes-en un nouveau.',
    'O link expirou ou já foi usado. Peça um novo.',
  ],
  'Anmelden hat nicht geklappt. Bitte fordere den Link auf diesem Handy neu an und öffne die neueste E-Mail.': [
    'Signing in didn’t work. Please request the link again on this phone and open the newest email.',
    '登录失败。请在这部手机上重新申请链接，并打开最新的邮件。',
    'No se pudo iniciar sesión. Pide el enlace de nuevo en este móvil y abre el correo más reciente.',
    'La connexion n’a pas marché. Redemande le lien sur ce téléphone et ouvre l’e-mail le plus récent.',
    'Não foi possível entrar. Peça o link de novo neste celular e abra o e-mail mais recente.',
  ],
  'Du bist angemeldet.': ['You’re signed in.', '你已登录。', 'Has iniciado sesión.', 'Tu es connecté.', 'Você entrou.'],
  'Käufe sind in dieser Testversion noch nicht eingerichtet.': ['Purchases aren’t set up in this test version yet.', '此测试版尚未开放购买。', 'Las compras aún no están disponibles en esta versión de prueba.', 'Les achats ne sont pas encore disponibles dans cette version de test.', 'As compras ainda não estão disponíveis nesta versão de teste.'],
  'Das Abo ist gerade nicht verfügbar. Bitte später erneut versuchen.': ['The subscription isn’t available right now. Please try again later.', '订阅暂时不可用，请稍后再试。', 'La suscripción no está disponible ahora. Inténtalo más tarde.', 'L’abonnement n’est pas disponible pour le moment. Réessaie plus tard.', 'A assinatura não está disponível agora. Tente mais tarde.'],
  'Der Kauf hat nicht geklappt. Es wurde nichts berechnet.': ['The purchase didn’t work. You weren’t charged.', '购买失败，未扣费。', 'La compra no ha funcionado. No se ha cobrado nada.', 'L’achat n’a pas marché. Rien n’a été facturé.', 'A compra não deu certo. Nada foi cobrado.'],
  'Pro ist wiederhergestellt.': ['Pro has been restored.', 'Pro 已恢复。', 'Pro se ha restaurado.', 'Pro a été restauré.', 'O Pro foi restaurado.'],
  'Kein aktives Pro-Abo gefunden.': ['No active Pro subscription found.', '未找到有效的 Pro 订阅。', 'No se ha encontrado ninguna suscripción Pro activa.', 'Aucun abonnement Pro actif trouvé.', 'Nenhuma assinatura Pro ativa encontrada.'],
  'Wiederherstellen hat nicht geklappt. Bitte später erneut versuchen.': ['Restoring didn’t work. Please try again later.', '恢复失败，请稍后再试。', 'No se pudo restaurar. Inténtalo más tarde.', 'La restauration a échoué. Réessaie plus tard.', 'Não foi possível restaurar. Tente mais tarde.'],
};

/** Übersetzt einen deutschen Text; {0}, {1} … werden durch die weiteren Werte ersetzt. */
export function t(de: string, ...args: (string | number)[]): string {
  const l = lang();
  const row = l === 'de' ? null : D[de];
  let s = row ? row[LANGS.indexOf(l) - 1] : de;
  args.forEach((a, i) => (s = s.split(`{${i}}`).join(String(a))));
  return s;
}
