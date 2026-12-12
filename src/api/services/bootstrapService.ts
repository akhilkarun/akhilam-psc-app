import { Platform } from 'react-native';
import { appConfig } from '../../config/app.config';
import { apiRequest } from '../../services/apiClient';
import {
  type BootstrapApiResponse,
  validateBootstrapResponse,
} from '../../types/bootstrap.types';

export type FetchBootstrapParams = {
  platform?: string;
  clientVersion?: string;
  schemaVersion?: string;
};

let inFlightBootstrapPromise: Promise<BootstrapApiResponse> | null = null;

export async function fetchBootstrapConfig(
  params: FetchBootstrapParams = {},
): Promise<BootstrapApiResponse> {
  if (inFlightBootstrapPromise) {
    return inFlightBootstrapPromise;
  }

  const platform = params.platform ?? (Platform.OS === 'ios' ? 'ios' : 'android');
  const clientVersion = params.clientVersion ?? appConfig.installedVersion;
  const schemaVersion = params.schemaVersion ?? appConfig.supportedSchemaVersion;

  const requestPromise = apiRequest<BootstrapApiResponse>('/api/v1/app/bootstrap', {
    method: 'GET',
    headers: {
      'X-App-Platform': platform,
      'X-App-Version': clientVersion,
      'X-Schema-Version': schemaVersion,
    },
    validate: validateBootstrapResponse,
  }).finally(() => {
    inFlightBootstrapPromise = null;
  });

  inFlightBootstrapPromise = requestPromise;
  return requestPromise;
}

export function resetBootstrapInFlightForTests(): void {
  inFlightBootstrapPromise = null;
}
