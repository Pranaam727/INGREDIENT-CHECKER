/**
 * Ingredient Checker 2.0 — Pure Domain Package Foundation (M0)
 *
 * Boundary rule: MUST NOT import NestJS, Prisma, React, Next.js, or DOM APIs.
 * Scientific assessment engine, normalization, allergen/intolerance separation,
 * and emergency trigger logic will be implemented in later milestones.
 */

export const ASSESSMENT_OUTCOMES = [
  'AVOID',
  'HIGH_CONCERN',
  'VERIFY',
  'NO_DETECTED_CONFLICT',
] as const;

export type AssessmentOutcome = (typeof ASSESSMENT_OUTCOMES)[number];

export const TRIGGER_CLASSES = ['ALLERGEN', 'INTOLERANCE', 'SENSITIVITY'] as const;

export type TriggerClass = (typeof TRIGGER_CLASSES)[number];

export const DOMAIN_BASELINE_VERSION = '2.0.0-m0';
