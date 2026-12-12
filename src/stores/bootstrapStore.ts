import { Platform } from 'react-native';
import { create } from 'zustand';
import { fetchBootstrapConfig } from '../api/services/bootstrapService';
import { appConfig } from '../config/app.config';
import { getDatabase } from '../db/database';
import {
  loadCachedBootstrapSnapshot,
  recordBootstrapAttemptFailure,
  saveBootstrapSnapshot,
} from '../db/repositories/bootstrapRepository';
import type { DatabaseAdapter } from '../db/types';
import { syncReferenceData } from '../services/referenceSyncManager';
import { useAppStore } from '../store/appStore';
import type {
  BootstrapData,
  MaintenanceConfig,
} from '../types/bootstrap.types';
import { type VersionStatus, evaluateAppVersion } from '../utils/semver';
import { useFeatureConfigStore } from './featureConfigStore';

export type BootstrapLifecycleStatus =
  | 'idle'
  | 'initializing'
  | 'ready'
  | 'offline_cached'
  | 'error';

export type BootstrapStoreState = {
  status: BootstrapLifecycleStatus;
  data: BootstrapData | null;
  versionStatus: VersionStatus;
  maintenance: MaintenanceConfig | null;
  errorMessage: string | null;
  lastFetchedAt: string | null;
  recommendedUpdateDismissed: boolean;
  initializeBootstrap: () => Promise<void>;
  refreshBootstrap: () => Promise<void>;
  dismissRecommendedUpdate: () => void;
};

let activeBootstrapRun: Promise<void> | null = null;

function applyBootstrapDataToStores(data: BootstrapData): {
  versionStatus: VersionStatus;
  maintenance: MaintenanceConfig;
} {
  useFeatureConfigStore.getState().setFlags(data.features ?? {});
  useAppStore.getState().applyBootstrapLocalization(data.localization);
  const versionStatus = evaluateAppVersion(appConfig.installedVersion, data.app?.version);
  return {
    versionStatus,
    maintenance: data.maintenance,
  };
}

export const useBootstrapStore = create<BootstrapStoreState>()((set, get) => ({
  status: 'idle',
  data: null,
  versionStatus: { kind: 'unavailable', installedVersion: appConfig.installedVersion },
  maintenance: null,
  errorMessage: null,
  lastFetchedAt: null,
  recommendedUpdateDismissed: false,

  dismissRecommendedUpdate: () => set({ recommendedUpdateDismissed: true }),

  initializeBootstrap: async () => {
    if (activeBootstrapRun) {
      return activeBootstrapRun;
    }

    activeBootstrapRun = (async () => {
      set({ status: 'initializing', errorMessage: null });

      let db: DatabaseAdapter | null = null;
      let hasCached = false;

      try {
        db = await getDatabase();
        const cached = await loadCachedBootstrapSnapshot(db);
        if (cached) {
          hasCached = true;
          const applied = applyBootstrapDataToStores(cached.response.data);
          set({
            data: cached.response.data,
            versionStatus: applied.versionStatus,
            maintenance: applied.maintenance,
            lastFetchedAt: cached.metadata?.last_successful_fetch_at ?? null,
          });
        }
      } catch {
        // Continue to network fetch even if local SQLite cache read failed
      }

      const platform = Platform.OS === 'ios' ? 'ios' : 'android';

      try {
        const fresh = await fetchBootstrapConfig({
          platform,
          clientVersion: appConfig.installedVersion,
          schemaVersion: appConfig.supportedSchemaVersion,
        });

        if (db) {
          await saveBootstrapSnapshot(db, fresh, platform);
        }

        const applied = applyBootstrapDataToStores(fresh.data);
        set({
          status: 'ready',
          data: fresh.data,
          versionStatus: applied.versionStatus,
          maintenance: applied.maintenance,
          errorMessage: null,
          lastFetchedAt: new Date().toISOString(),
        });

        // Non-blocking background reference-data sync
        if (db && fresh.data.reference_data) {
          syncReferenceData(db, fresh.data.reference_data).catch(() => undefined);
        }
      } catch (error) {
        if (db) {
          recordBootstrapAttemptFailure(
            db,
            platform,
            appConfig.supportedSchemaVersion,
          ).catch(() => undefined);
        }

        const message =
          error && typeof error === 'object' && 'message' in error
            ? String((error as { message: unknown }).message)
            : 'Unable to reach server.';

        if (hasCached || get().data) {
          set({
            status: 'offline_cached',
            errorMessage: null,
          });
        } else {
          set({
            status: 'error',
            errorMessage: message,
          });
        }
      }
    })().finally(() => {
      activeBootstrapRun = null;
    });

    return activeBootstrapRun;
  },

  refreshBootstrap: async () => {
    return get().initializeBootstrap();
  },
}));
