import type { UpdateInfo } from '../types/game';

export const APP_VERSION = '1.0.0';




const DEFAULT_GITHUB_VERSION_URL =
  'https://github.com/buimanhhuy-17806/so-tinh-diem/releases/latest/download/version.json';

const VERSION_URL =
  import.meta.env.VITE_VERSION_JSON_URL ||
  (import.meta.env.PROD ? DEFAULT_GITHUB_VERSION_URL : '/version.json');

function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/, '').split('.').map(Number);
  const pb = b.replace(/^v/, '').split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

/**
 * Kiểm tra bản cập nhật APK mới không chặn luồng mở app.
 * Bỏ qua trên iOS (vì iOS tự cập nhật qua PWA và không cài được .apk).
 * Nếu mất mạng hoặc lỗi tải JSON sẽ trả về null để người dùng tiếp tục dùng bình thường.
 */
export async function checkForAppUpdate(): Promise<UpdateInfo | null> {
  try {
    const isIOS =
      typeof navigator !== 'undefined' &&
      /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) return null;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);
    const res = await fetch(VERSION_URL, {
      cache: 'no-store',
      signal: controller.signal,
    });
    window.clearTimeout(timeout);

    if (!res.ok) return null;
    const data = (await res.json()) as {
      version?: string;
      apkUrl?: string;
      releaseNotes?: string;
    };

    if (!data.version || !data.apkUrl) return null;
    const hasUpdate = compareSemver(data.version, APP_VERSION) > 0;
    return {
      hasUpdate,
      latestVersion: data.version,
      apkUrl: data.apkUrl,
      releaseNotes: data.releaseNotes,
    };
  } catch {
    return null;
  }
}
