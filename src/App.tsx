import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomDock } from './components/BottomDock';
import { StationModal } from './components/StationModal';
import { TitleOverlay } from './components/TitleOverlay';
import { PROFILE } from './data/profile';
import { RoomAudio } from './room/audio';
import {
  createRoomScene,
  type RoomSceneController,
} from './room/createRoomScene';
import type { InteractiveAction } from './room/furniture';
import {
  INITIAL_ROOM_STATE,
  markStationDiscovered,
  nextFanSpeed,
  nextLightingMode,
  type CameraPresetId,
  type RoomState,
  type StationId,
} from './room/roomState';

function getInitialMode(): 'title' | 'playing' {
  if (typeof window === 'undefined') return 'title';
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' ? 'playing' : 'title';
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<RoomSceneController | null>(null);
  const audioRef = useRef<RoomAudio | null>(null);

  const [mode, setMode] = useState<'title' | 'playing'>(getInitialMode);
  const [roomState, setRoomState] = useState<RoomState>(INITIAL_ROOM_STATE);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [activeStation, setActiveStation] = useState<StationId | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const roomStateRef = useRef(roomState);
  roomStateRef.current = roomState;
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    document.body.dataset.state = mode;
  }, [mode]);

  const handleOpenStation = useCallback((station: StationId) => {
    audioRef.current?.playSoftChime();
    setActivePreset(station);
    setActiveStation(station);
    setRoomState((prev) => ({
      ...prev,
      discovered: markStationDiscovered(prev.discovered, station),
    }));
    sceneRef.current?.flyToPreset(station);
  }, []);

  const handleCycleLights = useCallback(() => {
    setRoomState((prev) => {
      const nextMode = nextLightingMode(prev.lightingMode);
      audioRef.current?.playSwitchClick(nextMode !== 'night');
      return { ...prev, lightingMode: nextMode };
    });
  }, []);

  const handleToggleDeskLamp = useCallback(() => {
    setRoomState((prev) => {
      const next = !prev.deskLampOn;
      audioRef.current?.playSwitchClick(next);
      return { ...prev, deskLampOn: next };
    });
  }, []);

  const handleCycleFan = useCallback(() => {
    setRoomState((prev) => {
      const next = nextFanSpeed(prev.fanSpeed);
      audioRef.current?.playSwitchClick(next > 0);
      return { ...prev, fanSpeed: next };
    });
  }, []);

  const handleToggleRocket = useCallback(() => {
    setRoomState((prev) => {
      const next = !prev.rocketLaunched;
      audioRef.current?.playRocketIgnition(next);
      return {
        ...prev,
        rocketLaunched: next,
        discovered: markStationDiscovered(prev.discovered, 'rocket'),
      };
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    setRoomState((prev) => {
      const next = !prev.muted;
      audioRef.current?.setMuted(next);
      return { ...prev, muted: next };
    });
  }, []);

  const handleSceneAction = useCallback(
    (action: InteractiveAction) => {
      if (action.type === 'station') {
        handleOpenStation(action.station);
      } else if (action.type === 'toggle-lights') {
        handleCycleLights();
      } else if (action.type === 'toggle-lamp') {
        handleToggleDeskLamp();
      } else if (action.type === 'cycle-fan') {
        handleCycleFan();
      } else if (action.type === 'toggle-rocket') {
        handleToggleRocket();
        setActivePreset('rocket');
        setActiveStation('rocket');
        sceneRef.current?.flyToPreset('rocket');
      } else if (action.type === 'spin-chair') {
        audioRef.current?.playWhoosh(0.32, 320);
        sceneRef.current?.triggerChairSpin();
      } else if (action.type === 'spin-globe') {
        audioRef.current?.playWhoosh(0.24, 520);
        sceneRef.current?.triggerGlobeSpin();
      } else if (action.type === 'clink-mug') {
        audioRef.current?.playCeramicClink();
        sceneRef.current?.triggerMugClink();
      } else if (action.type === 'toggle-pc') {
        setRoomState((prev) => {
          const next = !prev.pcBoost;
          audioRef.current?.playSwitchClick(next);
          return { ...prev, pcBoost: next };
        });
      }
    },
    [
      handleCycleFan,
      handleCycleLights,
      handleOpenStation,
      handleToggleDeskLamp,
      handleToggleRocket,
    ],
  );

  const actionHandlerRef = useRef(handleSceneAction);
  actionHandlerRef.current = handleSceneAction;

  // Mount WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const audio = new RoomAudio();
    audioRef.current = audio;

    const controller = createRoomScene(
      container,
      roomStateRef.current,
      modeRef.current,
      {
        onAction: (action) => actionHandlerRef.current(action),
        onHoverChange: (label) => setHoverLabel(label),
        onContextLost: () => setContextLost(true),
      },
    );
    sceneRef.current = controller;

    return () => {
      controller.dispose();
      sceneRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  // Push state updates cleanly without tearing down WebGL canvas
  useEffect(() => {
    sceneRef.current?.syncState(roomState, mode);
  }, [roomState, mode]);

  const handleStart = useCallback(() => {
    audioRef.current?.playSoftChime();
    setMode('playing');
    document.body.dataset.state = 'playing';
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modeRef.current === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (e.key === 'Escape' && activeStation) {
        setActiveStation(null);
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'l' || e.key === 'L') {
        handleCycleLights();
      } else if (e.key === 'r' || e.key === 'R') {
        setActivePreset('overview');
        setActiveStation(null);
        sceneRef.current?.flyToPreset('overview');
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStation, handleCycleLights, handleStart, handleToggleMute]);

  const handleSelectPreset = useCallback(
    (preset: CameraPresetId, openStation?: StationId) => {
      setActivePreset(preset);
      sceneRef.current?.flyToPreset(preset);
      if (openStation) {
        audioRef.current?.playSoftChime();
        setActiveStation(openStation);
        setRoomState((prev) => ({
          ...prev,
          discovered: markStationDiscovered(prev.discovered, openStation),
        }));
      } else {
        setActiveStation(null);
      }
    },
    [],
  );

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#121110]">
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Interactive 3D developer room for Michael Balyan"
      />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#121110] p-6 text-center">
          <div className="max-w-md rounded-xl border border-[rgba(244,239,232,0.16)] bg-[#191715] p-6">
            <h2 className="font-display text-xl font-bold text-[#f4efe8]">
              3D view paused
            </h2>
            <p className="mt-2 text-sm text-[#c2b8ac]">
              The graphics context was interrupted. Refresh the page to reload Michael&apos;s interactive room.
            </p>
          </div>
        </div>
      )}

      {mode === 'title' && <TitleOverlay onStart={handleStart} />}

      {mode === 'playing' && (
        <>
          {/* Minimal unobstructed top-left identity badge */}
          <div className="pointer-events-none fixed left-5 top-5 z-20 rounded-lg border border-[rgba(244,239,232,0.14)] bg-[rgba(22,20,18,0.88)] px-4 py-2.5">
            <div className="font-display text-base font-bold leading-tight text-[#f4efe8]">
              {PROFILE.displayName}
            </div>
            <div className="mt-0.5 text-xs text-[#d4a16a]">
              {PROFILE.role} · {PROFILE.specialty}
            </div>
          </div>

          {/* Subtle hover tooltip when pointing at an interactive 3D object */}
          {hoverLabel && !activeStation && (
            <div
              className="pointer-events-none fixed left-1/2 top-5 z-20 -translate-x-1/2 rounded-md border border-[rgba(217,130,43,0.45)] bg-[rgba(22,20,18,0.92)] px-3.5 py-1.5 text-xs font-medium text-[#f4efe8]"
              role="status"
            >
              {hoverLabel}
            </div>
          )}

          <BottomDock
            roomState={roomState}
            activePreset={activePreset}
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
            onSelectPreset={handleSelectPreset}
            onCycleLights={handleCycleLights}
            onToggleDeskLamp={handleToggleDeskLamp}
            onCycleFan={handleCycleFan}
            onToggleRocket={handleToggleRocket}
            onToggleMute={handleToggleMute}
          />

          <StationModal
            station={activeStation}
            rocketLaunched={roomState.rocketLaunched}
            onToggleRocket={handleToggleRocket}
            onClose={() => setActiveStation(null)}
          />
        </>
      )}
    </main>
  );
}
