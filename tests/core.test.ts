import { describe, it, expect, beforeEach } from 'vitest';
import { TrustTracker } from '../src/mechanics/TrustTracker';
import { CorruptionSystem } from '../src/core/CorruptionSystem';
import { SaveSystem } from '../src/core/SaveSystem';
import { determineEnding } from '../src/core/ParasiteVoice';
import { DEFAULT_SAVE } from '../src/core/types';

describe('TrustTracker', () => {
  let tracker: TrustTracker;

  beforeEach(() => {
    tracker = new TrustTracker(50);
  });

  it('starts with given trust value', () => {
    expect(new TrustTracker(75).getTrust()).toBe(75);
  });

  it('modifies trust within 0-100 bounds', () => {
    tracker.modify(30);
    expect(tracker.getTrust()).toBe(80);
    tracker.modify(-100);
    expect(tracker.getTrust()).toBe(0);
    tracker.modify(200);
    expect(tracker.getTrust()).toBe(100);
  });

  it('returns correct state based on trust', () => {
    expect(tracker.getState()).toBe('pressing');
    tracker.setTrust(85);
    expect(tracker.getState()).toBe('calm');
    tracker.setTrust(15);
    expect(tracker.getState()).toBe('panicked');
  });
});

describe('CorruptionSystem', () => {
  let corruption: CorruptionSystem;

  beforeEach(() => {
    corruption = new CorruptionSystem();
  });

  it('starts at phase 0', () => {
    expect(corruption.getPhase()).toBe(0);
  });

  it('advances phase on trigger', () => {
    corruption.setPhase(1, 'test');
    expect(corruption.getPhase()).toBe(1);
    corruption.setPhase(3, 'test');
    expect(corruption.getPhase()).toBe(3);
  });

  it('does not show lies at phase 0', () => {
    expect(corruption.shouldShowLie(true, 50)).toBe(false);
  });

  it('returns real item name when truth stone active', () => {
    corruption.setPhase(2, 'test');
    corruption.activateTruthStone(5000);
    const item = {
      id: 'tumar',
      realName: 'Тұмар',
      displayName: 'Тұмар',
      description: '',
      realDescription: '',
    };
    expect(corruption.getDisplayName(item)).toBe('Тұмар');
  });

  it('logs corruption effects', () => {
    corruption.setPhase(1, 'zone_enter');
    const logs = corruption.getLogs();
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.some((l) => l.effect === 'phase_change')).toBe(true);
  });
});

describe('SaveSystem', () => {
  beforeEach(() => {
    SaveSystem.deleteSave();
  });

  it('creates and loads save data', () => {
    const save = SaveSystem.createNew();
    save.zone = 2;
    save.trust = 40;
    SaveSystem.save(save);

    expect(SaveSystem.hasSave()).toBe(true);
    const loaded = SaveSystem.load();
    expect(loaded?.zone).toBe(2);
    expect(loaded?.trust).toBe(40);
  });

  it('returns null when no save exists', () => {
    expect(SaveSystem.load()).toBeNull();
  });
});

describe('determineEnding', () => {
  it('returns liberation for low trust with all artifacts', () => {
    const save = {
      ...DEFAULT_SAVE,
      trust: 20,
      artifacts_found: ['tumar', 'truth_stone', 'break_pattern', 'ancestor_bone', 'shaman_drum'],
      flags: { resisted_voice_zone4: true },
    };
    expect(determineEnding(save)).toBe('liberation');
  });

  it('returns absorption for high trust following voice', () => {
    const save = {
      ...DEFAULT_SAVE,
      trust: 80,
      flags: { followed_voice_zone4: true },
    };
    expect(determineEnding(save)).toBe('absorption');
  });

  it('returns merger for balanced play', () => {
    const save = {
      ...DEFAULT_SAVE,
      trust: 50,
      flags: {},
    };
    expect(determineEnding(save)).toBe('merger');
  });
});

describe('Anti-softlock rules', () => {
  it('getReal always returns uncorrupted item data', () => {
    const corruption = new CorruptionSystem();
    corruption.setPhase(3, 'test');
    const items = [{
      id: 'tumar',
      realName: 'Тұмар',
      displayName: 'Тұмар',
      description: 'Real desc',
      realDescription: 'Real desc',
    }];
    const real = corruption.getReal('tumar', items);
    expect(real?.realName).toBe('Тұмар');
  });
});
