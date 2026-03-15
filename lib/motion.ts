export const introStages = {
  stage1: [0, 0.25] as const,
  stage2: [0.25, 0.5] as const,
  stage3: [0.5, 0.75] as const,
  stage4: [0.75, 1] as const
};

export const introSpring = {
  stiffness: 110,
  damping: 24,
  mass: 0.35
};

export const introEasing = [0.25, 0.1, 0.25, 1] as const;
