import { Download, X } from 'lucide-react';
import type { UpdateInfo } from '../types/game';

interface UpdateBannerProps {
  update: UpdateInfo;
  onDismiss: () => void;
}

export function UpdateBanner({ update, onDismiss }: UpdateBannerProps) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/90 px-3.5 py-2.5 text-sm dark:border-blue-500/30 dark:bg-blue-500/10">
      <div className="min-w-0">
        <p className="truncate font-semibold text-blue-900 dark:text-blue-200">
          Có bản mới v{update.latestVersion}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <a
          href={update.apkUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-blue-600 px-3 text-xs font-bold text-white active:scale-95 dark:bg-blue-500"
        >
          <Download className="h-3.5 w-3.5" />
          Tải APK
        </a>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng thông báo cập nhật"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-blue-700/70 hover:bg-blue-100 dark:text-blue-300 dark:hover:bg-blue-500/20"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
