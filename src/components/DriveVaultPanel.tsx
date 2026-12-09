import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  ExternalLink,
  FileAudio,
  FileText,
  FolderOpen,
  LogOut,
  RefreshCw,
  Search,
  UploadCloud,
} from 'lucide-react';
import {
  DriveFileItem,
  formatDriveMimeLabel,
  getCachedDriveToken,
  initDriveAuth,
  listDriveFiles,
  saveTextFileToDrive,
  signInWithGoogleDrive,
  signOutGoogleDrive,
} from '../lib/googleDrive';

interface DriveVaultPanelProps {
  attachedFiles: DriveFileItem[];
  onToggleAttachFile: (file: DriveFileItem) => void;
  briefExportContent: string | null;
  briefExportFileName: string;
  flush?: boolean;
}

export function DriveVaultPanel({
  attachedFiles,
  onToggleAttachFile,
  briefExportContent,
  briefExportFileName,
  flush = false,
}: DriveVaultPanelProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [savingToDrive, setSavingToDrive] = useState(false);
  const [savedDriveLink, setSavedDriveLink] = useState<string | null>(null);

  const loadFiles = async (activeToken: string, query = searchQuery) => {
    setLoadingFiles(true);
    setErrorMessage(null);
    try {
      const items = await listDriveFiles(activeToken, query);
      setFiles(items);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        setNeedsAuth(true);
        setToken(null);
        setErrorMessage('Сессия Google Drive истекла. Войдите снова, чтобы обновить список.');
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'Не удалось загрузить файлы из Google Drive'
        );
      }
    } finally {
      setLoadingFiles(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (authUser, authToken) => {
        setUser(authUser);
        setToken(authToken);
        setNeedsAuth(false);
        void loadFiles(authToken, '');
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMessage(null);
    try {
      const result = await signInWithGoogleDrive();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      await loadFiles(result.accessToken, searchQuery);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Не удалось выполнить вход через Google. Разрешите всплывающие окна и попробуйте снова.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutGoogleDrive();
    setUser(null);
    setToken(null);
    setFiles([]);
    setNeedsAuth(true);
    setSavedDriveLink(null);
  };

  const handleConfirmSaveToDrive = async () => {
    if (!briefExportContent) return;
    const activeToken = token ?? getCachedDriveToken();
    if (!activeToken) {
      setNeedsAuth(true);
      setConfirmSaveOpen(false);
      return;
    }

    setSavingToDrive(true);
    setErrorMessage(null);
    try {
      const created = await saveTextFileToDrive(
        activeToken,
        briefExportFileName,
        briefExportContent
      );
      setSavedDriveLink(created.webViewLink ?? 'saved');
      setConfirmSaveOpen(false);
      await loadFiles(activeToken, searchQuery);
    } catch (err) {
      if (err instanceof Error && err.message === 'AUTH_EXPIRED') {
        setNeedsAuth(true);
        setToken(null);
      }
      setErrorMessage(
        err instanceof Error ? err.message : 'Ошибка сохранения брифа в Google Drive'
      );
      setConfirmSaveOpen(false);
    } finally {
      setSavingToDrive(false);
    }
  };

  return (
    <div
      id="drive"
      className={`flex h-full scroll-mt-20 flex-col justify-between p-6 ${
        flush ? 'bg-transparent' : 'kravt-surface rounded-lg'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#FACC15]">
              Google Drive · Материалы релиза
            </p>
            <h3 className="font-display mt-1 text-base font-bold tracking-[-0.015em] text-white sm:text-lg">
              Прикрепить демо или пресс-кит
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-[#C8CAD6]">
              Выберите демо-треки из Drive или сохраните готовый бриф KRAVT на диск.
            </p>
          </div>

          {!needsAuth && user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-white/12 px-3 py-1.5 text-xs font-medium text-[#C8CAD6] transition-colors hover:border-[#FACC15]/50 hover:text-[#FDE047]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Выйти</span>
            </button>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 border-l-0 border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200"
          >
            {errorMessage}
          </div>
        )}

        {needsAuth ? (
          <div className="mt-5 flex flex-col items-start gap-4 border-t border-white/10 pt-5">
            <div className="flex items-center gap-3 text-sm font-medium text-[#E4E6EF]">
              <FolderOpen className="h-5 w-5 text-[#FACC15]" />
              <span>Доступ к вашим материалам только с вашего разрешения</span>
            </div>
            <p className="text-xs leading-relaxed text-[#9E9FB0]">
              Мы запрашиваем доступ только для просмотра выбранных файлов и сохранения
              созданного брифа KRAVT. Ссылки на выбранные демо автоматически попадут в
              заявку для Юлии KRAVT.
            </p>

            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button"
            >
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isLoggingIn ? 'Подключение...' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9E9FB0]">
              <span>
                Аккаунт: <strong className="text-[#F5F4F8]">{user?.email}</strong>
              </span>
              <span className="font-mono-tabular">
                Прикреплено: {attachedFiles.length}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (token) void loadFiles(token, searchQuery);
              }}
              className="flex gap-2"
            >
              <label htmlFor="drive-search" className="sr-only">
                Поиск файлов на Google Drive
              </label>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6E7082]" />
                <input
                  id="drive-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Найти демо, mp3, видео или EPK..."
                  className="h-11 w-full rounded-md border border-white/12 bg-[#07060A] pr-3 pl-9 text-sm text-[#F5F4F8] placeholder:text-[#6E7082] focus:border-[#FACC15] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loadingFiles}
                aria-label="Обновить список файлов Google Drive"
                className="inline-flex h-11 items-center gap-1.5 rounded-md border border-white/12 bg-[#07060A] px-3.5 text-xs font-medium text-[#E4E6EF] hover:border-[#FACC15]/50 hover:text-[#FDE047] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loadingFiles ? 'animate-spin' : ''}`}
                />
                <span>Найти</span>
              </button>
            </form>

            <div className="max-h-[260px] divide-y divide-white/10 overflow-y-auto border border-white/12 bg-[#07060A]">
              {loadingFiles ? (
                <div className="p-4 text-center text-xs text-[#9E9FB0]">
                  Загрузка файлов из Google Drive...
                </div>
              ) : files.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#9E9FB0]">
                  Файлы по запросу не найдены. Попробуйте очистить поиск.
                </div>
              ) : (
                files.map((file) => {
                  const isAttached = attachedFiles.some((f) => f.id === file.id);
                  const isAudioOrVideo =
                    file.mimeType.startsWith('audio/') ||
                    file.mimeType.startsWith('video/');
                  return (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {isAudioOrVideo ? (
                          <FileAudio className="h-4 w-4 shrink-0 text-[#FACC15]" />
                        ) : (
                          <FileText className="h-4 w-4 shrink-0 text-[#9E9FB0]" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#F5F4F8]">
                            {file.name}
                          </p>
                          <p className="text-[11px] text-[#8E90A2]">
                            {formatDriveMimeLabel(file.mimeType)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Открыть ${file.name} в Google Drive`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/12 text-[#9E9FB0] hover:border-[#FACC15]/50 hover:text-[#FDE047]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleAttachFile(file)}
                          className={`inline-flex h-9 items-center gap-1 rounded-md px-3 text-xs font-semibold transition-colors ${
                            isAttached
                              ? 'bg-[#FACC15] text-[#07060A]'
                              : 'border border-white/12 text-[#E4E6EF] hover:border-[#FACC15]/50 hover:text-[#FDE047]'
                          }`}
                        >
                          {isAttached ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>В брифе</span>
                            </>
                          ) : (
                            <span>Прикрепить</span>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-white/10 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#9E9FB0]">
            {briefExportContent
              ? 'Дорожная карта сформирована и готова к сохранению.'
              : 'Сначала заполните бриф слева, чтобы сохранить его на Google Drive.'}
          </p>

          <button
            type="button"
            disabled={!briefExportContent || needsAuth || savingToDrive}
            onClick={() => setConfirmSaveOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-white/15 bg-[#07060A] px-4 py-2 text-xs font-semibold text-[#F5F4F8] transition-colors hover:border-[#FACC15]/55 hover:text-[#FDE047] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <UploadCloud className="h-4 w-4 text-[#FACC15]" />
            <span>Сохранить бриф в Drive</span>
          </button>
        </div>

        {savedDriveLink && (
          <p className="mt-3 text-xs text-emerald-400">
            Файл «{briefExportFileName}» успешно сохранён в вашем Google Drive.
          </p>
        )}
      </div>

      {confirmSaveOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-lg border border-white/15 bg-[#0B0A10] p-6 text-[#F5F4F8] shadow-2xl">
            <h4
              id="drive-confirm-title"
              className="font-display text-lg font-semibold text-white"
            >
              Сохранить файл в Google Drive?
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-[#C8CAD6]">
              В ваш Google Drive будет создан текстовый файл{' '}
              <strong className="text-white">«{briefExportFileName}»</strong> с
              дорожной картой релиза и списком выбранных материалов.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmSaveOpen(false)}
                className="min-h-[44px] rounded-md border border-white/12 px-4 py-2 text-sm font-medium text-[#C8CAD6] hover:bg-white/5"
              >
                Отмена
              </button>
              <button
                type="button"
                disabled={savingToDrive}
                onClick={handleConfirmSaveToDrive}
                className="min-h-[44px] rounded-md bg-[#FACC15] px-5 py-2 text-sm font-bold text-[#07060A] hover:bg-[#FDE047] disabled:opacity-60"
              >
                {savingToDrive ? 'Сохранение...' : 'Подтвердить сохранение'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
