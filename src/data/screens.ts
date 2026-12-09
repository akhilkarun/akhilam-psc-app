import { SCREEN_IDS, SCREEN_REGISTRY, type ScreenMeta } from '../config/routes';

export type ScreenItem = ScreenMeta;

export const screens: ScreenItem[] = SCREEN_IDS.map((id) => SCREEN_REGISTRY[id]);
