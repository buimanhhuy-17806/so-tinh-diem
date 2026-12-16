import type { UpdateInfo } from '../types/game';

export const APP_VERSION = '1.0.0';

/**
 * URL tới version.json trên GitHub Releases (có thể cấu hình qua biến môi trường VITE_VERSION_JSON_URL).
 * Mặc định fallback về /version.json cục bộ để app hoạt động an toàn kể cả khi offline.
 */
const VERSION_URL =
  import.meta.env.VITE_VERSION_JSON_URL || '/version.json';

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
 * Kiểm tra bản cập nhật mới không chặn luồng mở app.
 * Nếu mất mạng hoặc lỗi tải JSON sẽ trả về null để người dùng tiếp tục dùng bình thường.
 */
export async function checkForAppUpdate(): Promise<UpdateInfo | null> {
  try {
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
