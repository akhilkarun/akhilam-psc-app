import type { AppVersionInfo } from '../types/bootstrap.types';

export type VersionStatus =
  | { kind: 'up_to_date'; installedVersion: string; latestVersion: string }
  | {
      kind: 'recommended_update';
      installedVersion: string;
      latestVersion: string;
      storeUrl: string | null;
    }
  | {
      kind: 'mandatory_update';
      installedVersion: string;
      latestVersion: string;
      minimumSupported: string;
      storeUrl: string | null;
    }
  | { kind: 'unavailable'; installedVersion: string };

const SEMVER_REGEX = /^v?(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export function parseSemver(version: string | null | undefined): [number, number, number] | null {
  if (!version || typeof version !== 'string') return null;
  const match = SEMVER_REGEX.exec(version.trim());
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

export function compareSemver(a: string, b: string): number | null {
  const parsedA = parseSemver(a);
  const parsedB = parseSemver(b);
  if (!parsedA || !parsedB) return null;

  for (let i = 0; i < 3; i += 1) {
    if (parsedA[i] > parsedB[i]) return 1;
    if (parsedA[i] < parsedB[i]) return -1;
  }
  return 0;
}

export function evaluateAppVersion(
  installedVersion: string,
  versionInfo: AppVersionInfo | null | undefined,
): VersionStatus {
  if (!versionInfo || !parseSemver(installedVersion)) {
    return { kind: 'unavailable', installedVersion };
  }

  const minCmp = compareSemver(installedVersion, versionInfo.minimum_supported);
  const latestCmp = compareSemver(installedVersion, versionInfo.latest);

  if (minCmp === null || latestCmp === null) {
    return { kind: 'unavailable', installedVersion };
  }

  if (versionInfo.force_update || minCmp < 0) {
    return {
      kind: 'mandatory_update',
      installedVersion,
      latestVersion: versionInfo.latest,
      minimumSupported: versionInfo.minimum_supported,
      storeUrl: versionInfo.store_url ?? null,
    };
  }

  if (versionInfo.recommended_update || latestCmp < 0) {
    return {
      kind: 'recommended_update',
      installedVersion,
      latestVersion: versionInfo.latest,
      storeUrl: versionInfo.store_url ?? null,
    };
  }

  return {
    kind: 'up_to_date',
    installedVersion,
    latestVersion: versionInfo.latest,
  };
}
