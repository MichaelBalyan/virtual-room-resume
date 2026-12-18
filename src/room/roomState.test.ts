import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_STATIONS,
  CAMERA_PRESETS,
  INITIAL_ROOM_STATE,
  computeFanAngularSpeed,
  computeRocketTargetHeight,
  getDiscoveryProgress,
  isValidStationId,
  markStationDiscovered,
  nextFanSpeed,
  nextLightingMode,
} from './roomState';
import { PROFILE } from '../data/profile';

test('lighting mode cycles night -> evening -> day -> night', () => {
  assert.equal(nextLightingMode('night'), 'evening');
  assert.equal(nextLightingMode('evening'), 'day');
  assert.equal(nextLightingMode('day'), 'night');
});

test('fan speed cycles 0 -> 1 -> 2 -> 0 and angular velocity scales monotonically', () => {
  assert.equal(nextFanSpeed(0), 1);
  assert.equal(nextFanSpeed(1), 2);
  assert.equal(nextFanSpeed(2), 0);
  assert.equal(computeFanAngularSpeed(0), 0);
  assert.ok(computeFanAngularSpeed(1) > 0);
  assert.ok(computeFanAngularSpeed(2) > computeFanAngularSpeed(1));
});

test('discovery tracking deduplicates stations and clamps ratio', () => {
  const step1 = markStationDiscovered(INITIAL_ROOM_STATE.discovered, 'profile');
  const step2 = markStationDiscovered(step1, 'profile');
  const step3 = markStationDiscovered(step2, 'rocket');
  assert.deepEqual(step3, ['profile', 'rocket']);

  const progress = getDiscoveryProgress(step3);
  assert.equal(progress.count, 2);
  assert.equal(progress.total, ALL_STATIONS.length);
  assert.ok(progress.ratio > 0 && progress.ratio < 1);
});

test('every station has a matching camera preset and valid id check', () => {
  for (const station of ALL_STATIONS) {
    assert.equal(isValidStationId(station.id), true);
    assert.ok(CAMERA_PRESETS[station.id], `Missing camera preset for ${station.id}`);
  }
  assert.equal(isValidStationId('spacemobile'), false);
});

test('rocket target height hovers smoothly when launched and rests on cradle when docked', () => {
  assert.equal(computeRocketTargetHeight(false, 4.2, 0.85), 0.85);
  const hoverA = computeRocketTargetHeight(true, 0, 0.85);
  const hoverB = computeRocketTargetHeight(true, 0.7, 0.85);
  assert.ok(hoverA > 2.0);
  assert.notEqual(hoverA, hoverB);
});

test('profile data preserves requested personal links, name, contacts, and excludes SpaceMobile', () => {
  assert.equal(PROFILE.displayName, 'Michael Balyan');
  assert.equal(PROFILE.email, 'balyan.michael@gmail.com');
  assert.equal(PROFILE.phone, '+374 99011989');
  assert.equal(PROFILE.githubUrl, 'https://github.com/MichaelBalyan');
  assert.equal(
    PROFILE.linkedinUrl,
    'https://www.linkedin.com/in/mikayel-balyan-285b9a413/',
  );
  assert.equal(PROFILE.projects.some((p) => /spacemobile/i.test(p.title)), false);
  assert.equal(PROFILE.projects.some((p) => p.url === 'https://airslash-game.netlify.app/'), true);
  assert.equal(PROFILE.projects.some((p) => p.url === 'https://2048-flow-game.netlify.app/'), true);
  assert.ok(PROFILE.portraitPath.includes('photo_2026-09-13_10-56-57_c562f035.jpg'));
  assert.ok(PROFILE.cvPdfPath.includes('Mikayel_Balyan_CV_Java_986fb697.pdf'));
});
