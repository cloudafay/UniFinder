import { Hono } from 'hono';
import {
  CAMPUS_INTENTS,
  CAMPUS_PROMPTS,
  CLASS_YEARS,
  DEPARTMENTS,
  EVENT_CATEGORIES,
  FACULTIES,
  GROUP_CATEGORIES,
  INTEREST_CATEGORIES,
  MUSIC_GENRES,
  RHYTHM_SCHEDULES,
  SOCIAL_ENERGIES,
  STUDY_STYLES,
  UNIQUE_UNIVERSITIES,
  searchUniversities,
} from '@unifinder/shared';
import type { AppEnv } from '../types';

export const healthRoutes = new Hono<AppEnv>();

healthRoutes.get('/health', (c) => {
  return c.json({
    ok: true,
    service: 'unifinder-api',
    version: '2.0.0',
    env: c.env.APP_ENV ?? 'development',
    timestamp: new Date().toISOString(),
  });
});

healthRoutes.get('/v1/catalog/universities', (c) => {
  const q = c.req.query('q') ?? '';
  const items = q.trim() ? searchUniversities(q, 25) : UNIQUE_UNIVERSITIES;
  return c.json({ count: items.length, universities: items });
});

healthRoutes.get('/v1/catalog/campus', (c) => {
  return c.json({
    faculties: FACULTIES,
    departments: DEPARTMENTS,
    classYears: CLASS_YEARS,
    studyStyles: STUDY_STYLES,
    socialEnergies: SOCIAL_ENERGIES,
    campusIntents: CAMPUS_INTENTS,
    rhythmSchedules: RHYTHM_SCHEDULES,
    musicGenres: MUSIC_GENRES,
    interestCategories: INTEREST_CATEGORIES,
    prompts: CAMPUS_PROMPTS,
    eventCategories: EVENT_CATEGORIES,
    groupCategories: GROUP_CATEGORIES,
  });
});
