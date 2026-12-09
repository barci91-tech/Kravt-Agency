import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
  Auth,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.readonly',
  'https://www.googleapis.com/auth/drive.file',
];

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let cachedAccessToken: string | null = null;
let isSigningIn = false;

function ensureFirebaseAuth(): Auth {
  if (!firebaseApp) {
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  if (!firebaseAuth) {
    firebaseAuth = getAuth(firebaseApp);
  }
  return firebaseAuth;
}

function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of DRIVE_SCOPES) {
    provider.addScope(scope);
  }
  return provider;
}

export function initDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
): () => void {
  const auth = ensureFirebaseAuth();
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function signInWithGoogleDrive(): Promise<{
  user: User;
  accessToken: string;
}> {
  const auth = ensureFirebaseAuth();
  const provider = createGoogleProvider();
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Не удалось получить токен доступа Google Drive');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Браузер заблокировал окно входа Google. Разрешите всплывающие окна или откройте сайт в новой вкладке.'
      );
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Окно входа Google было закрыто до завершения авторизации.');
    }
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        'Этот домен пока не добавлен в Firebase Auth. Вы можете просто вставить ссылку на демо в форму слева.'
      );
    }
    throw err;
  } finally {
    isSigningIn = false;
  }
}

export function getCachedDriveToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogleDrive(): Promise<void> {
  const auth = ensureFirebaseAuth();
  await auth.signOut();
  cachedAccessToken = null;
}

export async function listDriveFiles(
  accessToken: string,
  searchQuery = ''
): Promise<DriveFileItem[]> {
  const qParts = ['trashed = false'];
  if (searchQuery.trim()) {
    const escaped = searchQuery.trim().replace(/'/g, "\\'");
    qParts.push(`name contains '${escaped}'`);
  }

  const params = new URLSearchParams({
    pageSize: '18',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,size,webViewLink)',
    q: qParts.join(' and '),
  });

  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      throw new Error('AUTH_EXPIRED');
    }
    const errText = await res.text();
    throw new Error(`Ошибка загрузки файлов Google Drive (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { files?: DriveFileItem[] };
  return data.files ?? [];
}

export async function saveTextFileToDrive(
  accessToken: string,
  fileName: string,
  content: string
): Promise<DriveFileItem> {
  const metadata = {
    name: fileName,
    mimeType: 'text/plain',
  };

  const boundary = 'kravt_drive_boundary_2026';
  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: text/plain; charset=UTF-8\r\n\r\n` +
    `${content}\r\n` +
    `--${boundary}--`;

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!res.ok) {
    if (res.status === 401) {
      cachedAccessToken = null;
      throw new Error('AUTH_EXPIRED');
    }
    const errText = await res.text();
    throw new Error(`Не удалось сохранить файл в Google Drive (${res.status}): ${errText}`);
  }

  return (await res.json()) as DriveFileItem;
}

export function formatDriveMimeLabel(mimeType: string): string {
  if (mimeType.startsWith('audio/')) return 'Аудио / Демо';
  if (mimeType.startsWith('video/')) return 'Видео / Клип';
  if (mimeType.includes('folder')) return 'Папка';
  if (mimeType.includes('pdf')) return 'PDF / Пресс-кит';
  if (mimeType.includes('document')) return 'Google Документ';
  if (mimeType.includes('spreadsheet')) return 'Таблица';
  if (mimeType.includes('presentation')) return 'Презентация';
  if (mimeType.startsWith('image/')) return 'Изображение';
  return 'Файл';
}
