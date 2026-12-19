export type LightingMode = 'night' | 'evening' | 'day';

export type FanSpeed = 0 | 1 | 2;

export type StationId =
  | 'profile'
  | 'projects'
  | 'shelf'
  | 'cv'
  | 'portrait'
  | 'rocket'
  | 'contact';

export type CameraPresetId = 'overview' | StationId;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: Vec3;
  target: Vec3;
}

export interface StationMeta {
  id: StationId;
  label: string;
  shortHint: string;
  objectName: string;
}

export interface RoomState {
  lightingMode: LightingMode;
  deskLampOn: boolean;
  fanSpeed: FanSpeed;
  rocketLaunched: boolean;
  pcBoost: boolean;
  muted: boolean;
  discovered: StationId[];
}

export const ALL_STATIONS: StationMeta[] = [
  {
    id: 'profile',
    label: 'Desk',
    shortHint: 'Primary monitor · Profile & focus',
    objectName: 'Primary Monitor',
  },
  {
    id: 'cv',
    label: 'CV',
    shortHint: 'Desk stand · View & download PDF',
    objectName: 'CV Stand',
  },
  {
    id: 'projects',
    label: 'Games',
    shortHint: 'Second monitor & posters · Play & repos',
    objectName: 'Games & GitHub',
  },
  {
    id: 'shelf',
    label: 'Shelf',
    shortHint: 'Bookshelf · YSCI, skills & languages',
    objectName: 'Bookshelf',
  },
  {
    id: 'portrait',
    label: 'Portrait',
    shortHint: 'Framed photo · About Michael',
    objectName: 'Wall Portrait',
  },
  {
    id: 'rocket',
    label: 'Rocket',
    shortHint: 'Launchable model · Future goals & AI lab',
    objectName: 'Interactive Rocket',
  },
  {
    id: 'contact',
    label: 'Contact',
    shortHint: 'Phone dock · Email, phone & socials',
    objectName: 'Smartphone',
  },
];

export const STATION_MAP: Record<StationId, StationMeta> = ALL_STATIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<StationId, StationMeta>,
);

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: 'Overview',
    position: { x: 0.35, y: 2.38, z: 5.25 },
    target: { x: -0.05, y: 1.32, z: -1.35 },
  },
  profile: {
    id: 'profile',
    label: 'Desk',
    position: { x: -0.05, y: 1.56, z: 0.65 },
    target: { x: -0.15, y: 1.24, z: -2.02 },
  },
  cv: {
    id: 'cv',
    label: 'CV',
    position: { x: 1.38, y: 1.36, z: -0.78 },
    target: { x: 0.96, y: 1.0, z: -1.86 },
  },
  projects: {
    id: 'projects',
    label: 'Games',
    position: { x: 0.65, y: 1.85, z: 0.15 },
    target: { x: 3.6, y: 1.88, z: -0.75 },
  },
  shelf: {
    id: 'shelf',
    label: 'Shelf',
    position: { x: -0.55, y: 1.65, z: 0.55 },
    target: { x: -3.4, y: 1.28, z: -0.75 },
  },
  portrait: {
    id: 'portrait',
    label: 'Portrait',
    position: { x: -1.85, y: 2.02, z: -0.35 },
    target: { x: -1.85, y: 2.08, z: -2.96 },
  },
  rocket: {
    id: 'rocket',
    label: 'Rocket',
    position: { x: 1.65, y: 1.55, z: 0.2 },
    target: { x: 2.55, y: 1.35, z: -1.92 },
  },
  contact: {
    id: 'contact',
    label: 'Contact',
    position: { x: -1.08, y: 1.25, z: -0.72 },
    target: { x: -1.02, y: 0.9, z: -1.78 },
  },
};

export const INITIAL_ROOM_STATE: RoomState = {
  lightingMode: 'night',
  deskLampOn: true,
  fanSpeed: 1,
  rocketLaunched: false,
  pcBoost: false,
  muted: false,
  discovered: [],
};

export const LIGHTING_CYCLE: LightingMode[] = ['night', 'evening', 'day'];

export const LIGHTING_LABELS: Record<LightingMode, string> = {
  night: 'Night',
  evening: 'Evening',
  day: 'Day',
};

export const FAN_SPEED_LABELS: Record<FanSpeed, string> = {
  0: 'Off',
  1: 'Low',
  2: 'High',
};

export function nextLightingMode(current: LightingMode): LightingMode {
  const index = LIGHTING_CYCLE.indexOf(current);
  const nextIdx = (index + 1) % LIGHTING_CYCLE.length;
  return LIGHTING_CYCLE[nextIdx];
}

export function nextFanSpeed(current: FanSpeed): FanSpeed {
  if (current === 0) return 1;
  if (current === 1) return 2;
  return 0;
}

export function markStationDiscovered(
  current: StationId[],
  stationId: StationId,
): StationId[] {
  if (current.includes(stationId)) return current;
  return [...current, stationId];
}

export function getDiscoveryProgress(discovered: StationId[]): {
  count: number;
  total: number;
  ratio: number;
} {
  const unique = new Set(discovered);
  const total = ALL_STATIONS.length;
  const count = Math.min(unique.size, total);
  return {
    count,
    total,
    ratio: total > 0 ? count / total : 0,
  };
}

export function isValidStationId(value: string): value is StationId {
  return value in STATION_MAP;
}

export function computeRocketTargetHeight(
  launched: boolean,
  elapsedSec: number,
  baseElevation: number,
): number {
  if (!launched) return baseElevation;
  return baseElevation + 1.35 + Math.sin(elapsedSec * 2.2) * 0.14;
}

export function computeFanAngularSpeed(speed: FanSpeed): number {
  if (speed === 0) return 0;
  if (speed === 1) return 2.4;
  return 6.2;
}
