import { describe, expect, it } from 'vitest';
import {
  CORE_MODULES,
  LEARNING_PATHS,
  getFeaturedPaths,
  getPathBySlug,
} from '../shared/curriculum.ts';
import { CoreModuleSchema, LearningPathSchema } from '../shared/schema.ts';

describe('curriculum blueprint', () => {
  it('defines all 10 core modules with valid schemas and unique slugs', () => {
    expect(CORE_MODULES).toHaveLength(10);
    const slugs = new Set<string>();
    for (const mod of CORE_MODULES) {
      expect(() => CoreModuleSchema.parse(mod)).not.toThrow();
      expect(slugs.has(mod.slug)).toBe(false);
      slugs.add(mod.slug);
    }
  });

  it('defines Beginner, Intermediate, and Advanced paths for every module', () => {
    expect(LEARNING_PATHS).toHaveLength(30);
    const pathSlugs = new Set<string>();
    const lessonSlugs = new Set<string>();

    for (const path of LEARNING_PATHS) {
      expect(() => LearningPathSchema.parse(path)).not.toThrow();
      expect(pathSlugs.has(path.slug)).toBe(false);
      pathSlugs.add(path.slug);
      expect(getPathBySlug(path.slug)?.id).toBe(path.id);

      for (const lesson of path.lessons) {
        expect(lessonSlugs.has(lesson.slug)).toBe(false);
        lessonSlugs.add(lesson.slug);
      }
    }

    for (const mod of CORE_MODULES) {
      const levels = LEARNING_PATHS.filter((p) => p.moduleSlug === mod.slug).map((p) => p.level);
      expect(levels).toEqual(['Beginner', 'Intermediate', 'Advanced']);
    }
  });

  it('returns featured paths for the hero showcase', () => {
    const featured = getFeaturedPaths();
    expect(featured.length).toBeGreaterThanOrEqual(3);
  });
});
