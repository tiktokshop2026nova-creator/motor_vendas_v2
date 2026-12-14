import React from 'react';
import type {MotorArchetype} from './motor-spec';
import type {IntentKind} from './types';
import {clinical, punchy, tense} from './tokens/motion';
import {
  resolveIntentOverride,
  type IntentPersonalityOverride,
} from './engine/intentMapper';

export interface SpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
}

export interface MotionPersonalityProfile {
  archetype: MotorArchetype;
  spring: {
    entry: SpringConfig;
    card: SpringConfig;
    callout: SpringConfig;
    micro: SpringConfig;
  };
  entryFrames: number;
  camera: {
    frames: number;
    travelX: number;
    travelY: number;
    scale: number;
  };
  container: {
    cardRadius: number;
    badgeRadius: number;
    pillRadius: number;
    frameRadius: number;
    barRadius: number;
    borderWidth: number;
  };
  typography: {
    fontFamily: string;
    titleWeight: number;
    pillWeight: number;
    numberWeight: number;
  };
  sfx: {
    volumeMultiplier: number;
    minVolume: number;
    maxVolume: number;
  };
  visual: {
    aggression: number;
    glowStrength: number;
  };
}

export const MOTION_PERSONALITY_PROFILES: Record<
  MotorArchetype,
  MotionPersonalityProfile
> = {
  EDITORIAL_FASHION: {
    archetype: 'EDITORIAL_FASHION',
    spring: {
      entry: {damping: clinical.damping, stiffness: clinical.stiffness, mass: clinical.mass},
      card: {damping: clinical.damping, stiffness: clinical.stiffness, mass: clinical.mass},
      callout: {damping: clinical.damping, stiffness: clinical.stiffness, mass: clinical.mass},
      micro: {damping: clinical.damping, stiffness: clinical.stiffness, mass: clinical.mass},
    },
    entryFrames: 7,
    camera: {frames: 24, travelX: 3, travelY: 2, scale: 0.008},
    container: {
      cardRadius: 8,
      badgeRadius: 8,
      pillRadius: 8,
      frameRadius: 12,
      barRadius: 6,
      borderWidth: 1,
    },
    typography: {
      fontFamily: "'Georgia', 'Times New Roman', serif",
      titleWeight: 700,
      pillWeight: 700,
      numberWeight: 800,
    },
    sfx: {volumeMultiplier: 0.45, minVolume: 0.12, maxVolume: 0.26},
    visual: {aggression: 0.65, glowStrength: 0.35},
  },
  DIRECT_UTILITY: {
    archetype: 'DIRECT_UTILITY',
    spring: {
      entry: {damping: punchy.damping, stiffness: punchy.stiffness, mass: punchy.mass},
      card: {damping: punchy.damping, stiffness: punchy.stiffness, mass: punchy.mass},
      callout: {damping: punchy.damping, stiffness: punchy.stiffness, mass: punchy.mass},
      micro: {damping: punchy.damping, stiffness: punchy.stiffness, mass: punchy.mass},
    },
    entryFrames: 4,
    camera: {frames: 16, travelX: 6, travelY: 4, scale: 0.024},
    container: {
      cardRadius: 24,
      badgeRadius: 12,
      pillRadius: 999,
      frameRadius: 20,
      barRadius: 18,
      borderWidth: 2,
    },
    typography: {
      fontFamily: "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif",
      titleWeight: 900,
      pillWeight: 900,
      numberWeight: 900,
    },
    sfx: {volumeMultiplier: 1, minVolume: 0.2, maxVolume: 0.42},
    visual: {aggression: 1.15, glowStrength: 1.1},
  },
  TECH_SPEC: {
    archetype: 'TECH_SPEC',
    spring: {
      entry: {damping: tense.damping, stiffness: tense.stiffness, mass: tense.mass},
      card: {damping: tense.damping, stiffness: tense.stiffness, mass: tense.mass},
      callout: {damping: tense.damping, stiffness: tense.stiffness, mass: tense.mass},
      micro: {damping: tense.damping, stiffness: tense.stiffness, mass: tense.mass},
    },
    entryFrames: 5,
    camera: {frames: 21, travelX: 5, travelY: 3, scale: 0.018},
    container: {
      cardRadius: 16,
      badgeRadius: 10,
      pillRadius: 999,
      frameRadius: 18,
      barRadius: 14,
      borderWidth: 1.5,
    },
    typography: {
      fontFamily: "'Inter', 'Montserrat', 'Segoe UI', Arial, sans-serif",
      titleWeight: 900,
      pillWeight: 800,
      numberWeight: 900,
    },
    sfx: {volumeMultiplier: 1, minVolume: 0.2, maxVolume: 0.42},
    visual: {aggression: 0.9, glowStrength: 0.85},
  },
};

const applyIntentOverride = (
  profile: MotionPersonalityProfile,
  override?: IntentPersonalityOverride,
): MotionPersonalityProfile => {
  if (!override) return profile;

  const containerScale = override.containerScale ?? 1;
  return {
    ...profile,
    spring: {
      ...profile.spring,
      entry: {...profile.spring.entry, ...override.springEntry},
    },
    container: {
      ...profile.container,
      cardRadius: profile.container.cardRadius * containerScale,
      badgeRadius: profile.container.badgeRadius * containerScale,
      frameRadius: profile.container.frameRadius * containerScale,
      barRadius: profile.container.barRadius * containerScale,
    },
    sfx: {
      ...profile.sfx,
      volumeMultiplier:
        profile.sfx.volumeMultiplier * (override.sfxVolumeMultiplier ?? 1),
    },
    visual: {
      ...profile.visual,
      aggression:
        profile.visual.aggression * (override.visualAggression ?? 1),
    },
  };
};

interface MotionPersonalityContextValue {
  archetype: MotorArchetype;
  baseProfile: MotionPersonalityProfile;
  profile: MotionPersonalityProfile;
}

const MotionPersonalityContext =
  React.createContext<MotionPersonalityContextValue | undefined>(undefined);

export const MotionPersonalityProvider: React.FC<{
  archetype?: MotorArchetype;
  intent?: IntentKind;
  children: React.ReactNode;
}> = ({archetype, intent, children}) => {
  const parent = React.useContext(MotionPersonalityContext);
  const selectedArchetype =
    archetype ?? parent?.archetype ?? 'DIRECT_UTILITY';
  const baseProfile =
    archetype !== undefined
      ? MOTION_PERSONALITY_PROFILES[selectedArchetype]
      : parent?.baseProfile ?? MOTION_PERSONALITY_PROFILES[selectedArchetype];
  const override = intent ? resolveIntentOverride(intent) : undefined;
  const profile = React.useMemo(
    () => applyIntentOverride(baseProfile, override),
    [baseProfile, override],
  );

  return (
    <MotionPersonalityContext.Provider
      value={{archetype: selectedArchetype, baseProfile, profile}}
    >
      {children}
    </MotionPersonalityContext.Provider>
  );
};

export const useMotionPersonality = (): MotionPersonalityProfile =>
  React.useContext(MotionPersonalityContext)?.profile ??
  MOTION_PERSONALITY_PROFILES.DIRECT_UTILITY;
