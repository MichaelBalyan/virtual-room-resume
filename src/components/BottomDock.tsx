import {
  ChevronDown,
  ChevronUp,
  Fan,
  LampDesk,
  Moon,
  Rocket,
  Sun,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ALL_STATIONS,
  FAN_SPEED_LABELS,
  LIGHTING_LABELS,
  getDiscoveryProgress,
  type CameraPresetId,
  type RoomState,
  type StationId,
} from '../room/roomState';

interface BottomDockProps {
  roomState: RoomState;
  activePreset: CameraPresetId;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectPreset: (preset: CameraPresetId, openStation?: StationId) => void;
  onCycleLights: () => void;
  onToggleDeskLamp: () => void;
  onCycleFan: () => void;
  onToggleRocket: () => void;
  onToggleMute: () => void;
}

export function BottomDock({
  roomState,
  activePreset,
  collapsed,
  onToggleCollapse,
  onSelectPreset,
  onCycleLights,
  onToggleDeskLamp,
  onCycleFan,
  onToggleRocket,
  onToggleMute,
}: BottomDockProps) {
  const progress = getDiscoveryProgress(roomState.discovered);

  const LightIcon =
    roomState.lightingMode === 'night'
      ? Moon
      : roomState.lightingMode === 'evening'
        ? Sunset
        : Sun;

  return (
    <div
      className="pointer-events-none fixed bottom-4 left-1/2 z-30 flex w-[min(1040px,96vw)] flex-col items-center transition-transform duration-300 ease-out"
      style={{
        transform: collapsed
          ? 'translate(-50%, calc(100% - 38px))'
          : 'translate(-50%, 0)',
      }}
    >
      {/* Collapse / Expand tab attached to top edge of dock */}
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          onToggleCollapse();
        }}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show room controls' : 'Hide room controls'}
        className="pointer-events-auto inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-t-lg border border-b-0 border-[rgba(244,239,232,0.16)] bg-[rgba(22,20,18,0.95)] px-3.5 py-1.5 text-xs font-medium text-[#d4cabf] transition-colors hover:text-[#f4efe8]"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {/* Main unified horizontal dock (solid rgba surface, zero backdrop-blur!) */}
      <nav
        aria-label="Room navigation and interactive controls"
        className="pointer-events-auto flex w-full flex-col gap-2 rounded-xl border border-[rgba(244,239,232,0.16)] bg-[rgba(22,20,18,0.95)] p-2.5 shadow-[0_14px_38px_rgba(0,0,0,0.48)] md:flex-row md:items-center md:justify-between md:gap-3"
      >
        {/* Camera & Station buttons */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 md:pb-0">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onSelectPreset('overview');
            }}
            className={`min-h-[36px] shrink-0 cursor-pointer rounded-md px-3 text-xs font-medium whitespace-nowrap transition-colors ${
              activePreset === 'overview'
                ? 'bg-[#d9822b] text-[#15120f]'
                : 'text-[#d4cabf] hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]'
            }`}
          >
            Overview
          </button>

          {ALL_STATIONS.map((station) => {
            const isActive = activePreset === station.id;
            const visited = roomState.discovered.includes(station.id);
            return (
              <button
                key={station.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectPreset(station.id, station.id);
                }}
                aria-label={`Inspect ${station.label}`}
                className={`min-h-[36px] shrink-0 cursor-pointer rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#d9822b] text-[#15120f]'
                    : visited
                      ? 'text-[#f4efe8] hover:bg-[rgba(244,239,232,0.1)]'
                      : 'text-[#b5aba0] hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]'
                }`}
              >
                {station.label}
              </button>
            );
          })}
        </div>

        {/* Hairline divider */}
        <div
          aria-hidden="true"
          className="hidden h-6 w-px shrink-0 bg-[rgba(244,239,232,0.14)] md:block"
        />

        {/* Room physical toggles */}
        <div className="flex items-center justify-between gap-1.5 md:justify-end">
          <div className="flex items-center gap-1 overflow-x-auto">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleLights();
              }}
              aria-label={`Room lighting: ${LIGHTING_LABELS[roomState.lightingMode]}. Click to cycle.`}
              className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[rgba(244,239,232,0.14)] bg-[rgba(255,255,255,0.04)] px-2.5 text-xs font-medium text-[#f4efe8] whitespace-nowrap transition-colors hover:bg-[rgba(255,255,255,0.1)]"
            >
              <LightIcon className="h-3.5 w-3.5 text-[#e5a055]" aria-hidden="true" />
              <span>{LIGHTING_LABELS[roomState.lightingMode]}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleDeskLamp();
              }}
              aria-pressed={roomState.deskLampOn}
              aria-label={roomState.deskLampOn ? 'Turn off desk lamp' : 'Turn on desk lamp'}
              className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                roomState.deskLampOn
                  ? 'bg-[rgba(217,130,43,0.2)] text-[#f2c185]'
                  : 'text-[#b5aba0] hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]'
              }`}
            >
              <LampDesk className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Lamp</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleFan();
              }}
              aria-label={`Ceiling fan speed: ${FAN_SPEED_LABELS[roomState.fanSpeed]}`}
              className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-medium text-[#d4cabf] whitespace-nowrap transition-colors hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]"
            >
              <Fan className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{FAN_SPEED_LABELS[roomState.fanSpeed]}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleRocket();
              }}
              aria-pressed={roomState.rocketLaunched}
              aria-label={roomState.rocketLaunched ? 'Dock rocket' : 'Launch rocket'}
              className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                roomState.rocketLaunched
                  ? 'bg-[rgba(200,85,43,0.26)] text-[#f5b495]'
                  : 'text-[#d4cabf] hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]'
              }`}
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{roomState.rocketLaunched ? 'Dock' : 'Launch'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-pressed={roomState.muted}
              aria-label={roomState.muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-md text-[#d4cabf] transition-colors hover:bg-[rgba(244,239,232,0.08)] hover:text-[#f4efe8]"
            >
              {roomState.muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <span
            className="shrink-0 pl-1 font-mono text-[11px] tabular-nums text-[#a89e92]"
            aria-label={`${progress.count} of ${progress.total} room corners explored`}
          >
            {progress.count}/{progress.total}
          </span>
        </div>
      </nav>
    </div>
  );
}
