import {
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
  type WriteBatch,
} from 'firebase/firestore';
import { CORE_MODULES, LEARNING_PATHS } from '@shared/curriculum';
import { db, handleFirestoreError, OperationType } from './firebase';

export const CURRICULUM_SENTINEL_DOC = 'curriculum_v1';
export const CURRICULUM_SCHEMA_VERSION = 1;

export interface SeedSummary {
  alreadyInitialized: boolean;
  modulesCount: number;
  pathsCount: number;
  coursesCount: number;
  lessonsCount: number;
  pathLessonsCount: number;
  projectsCount: number;
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

/**
 * Checks the one-time sentinel document so collections are seeded only once.
 */
export async function checkCurriculumInitialized(): Promise<boolean> {
  const path = `system_meta/${CURRICULUM_SENTINEL_DOC}`;
  try {
    const snap = await getDoc(doc(db, 'system_meta', CURRICULUM_SENTINEL_DOC));
    return snap.exists() && snap.data()?.initialized === true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/**
 * Idempotently creates and populates all AIMultiNexa curriculum collections in Firestore
 * using batched writes conforming strictly to firebase-blueprint.json and firestore.rules.
 * Must be called only by a verified admin user.
 */
export async function initializeFirestoreCollections(
  adminUid: string,
  adminEmail: string,
): Promise<SeedSummary> {
  const already = await checkCurriculumInitialized();
  if (already) {
    return {
      alreadyInitialized: true,
      modulesCount: CORE_MODULES.length,
      pathsCount: LEARNING_PATHS.length,
      coursesCount: CORE_MODULES.length,
      lessonsCount: LEARNING_PATHS.reduce((acc, p) => acc + p.lessons.length, 0),
      pathLessonsCount: LEARNING_PATHS.reduce((acc, p) => acc + p.lessons.length, 0),
      projectsCount: LEARNING_PATHS.length,
    };
  }

  const MAX_BATCH_OPS = 350;
  let batch: WriteBatch = writeBatch(db);
  let opCount = 0;

  const flushIfNeeded = async (force = false) => {
    if (opCount === 0) return;
    if (force || opCount >= MAX_BATCH_OPS) {
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'curriculum_seed_batch');
      }
      batch = writeBatch(db);
      opCount = 0;
    }
  };

  // Ensure trusted admin record exists
  batch.set(doc(db, 'admins', adminUid), {
    email: clampString(adminEmail, 200),
    grantedAt: serverTimestamp(),
  });
  opCount += 1;

  // 1. modules (10) & courses (10)
  for (const mod of CORE_MODULES) {
    batch.set(doc(db, 'modules', mod.id), {
      id: mod.id,
      number: mod.number,
      slug: mod.slug,
      title: clampString(mod.title, 160),
      shortTitle: clampString(mod.shortTitle, 60),
      summary: clampString(mod.summary, 800),
      focusAreas: mod.focusAreas.slice(0, 10).map((f) => clampString(f, 300)),
      status: mod.status,
      published: true,
      updatedAt: serverTimestamp(),
    });
    opCount += 1;

    const courseId = `course-${mod.slug}`;
    batch.set(doc(db, 'courses', courseId), {
      id: courseId,
      slug: `course-${mod.slug}`.slice(0, 160),
      moduleId: mod.id,
      level: 'Beginner',
      title: clampString(`${mod.shortTitle} Core Track`, 160),
      summary: clampString(mod.summary, 800),
      status: mod.status,
      published: true,
      updatedAt: serverTimestamp(),
    });
    opCount += 1;
    await flushIfNeeded();
  }

  let lessonsCount = 0;
  let pathLessonsCount = 0;
  let projectsCount = 0;

  // 2. paths (30), lessons, path_lessons, projects (30)
  for (const pathItem of LEARNING_PATHS) {
    batch.set(doc(db, 'paths', pathItem.id), {
      id: pathItem.id,
      slug: pathItem.slug.slice(0, 160),
      moduleId: pathItem.moduleId,
      moduleSlug: pathItem.moduleSlug.slice(0, 140),
      moduleTitle: clampString(pathItem.moduleTitle, 160),
      moduleNumber: pathItem.moduleNumber,
      level: pathItem.level,
      title: clampString(pathItem.title, 160),
      summary: clampString(pathItem.summary, 800),
      prerequisites: pathItem.prerequisites.slice(0, 12).map((s) => clampString(s, 300)),
      outcomes: pathItem.outcomes.slice(0, 12).map((s) => clampString(s, 300)),
      featured: pathItem.featured,
      status: pathItem.status,
      published: true,
      updatedAt: serverTimestamp(),
    });
    opCount += 1;

    for (const lesson of pathItem.lessons) {
      batch.set(doc(db, 'lessons', lesson.id), {
        id: lesson.id,
        slug: lesson.slug.slice(0, 200),
        moduleId: pathItem.moduleId,
        pathId: pathItem.id,
        order: lesson.order,
        title: clampString(lesson.title, 200),
        summary: clampString(lesson.summary, 800),
        status: lesson.status,
        published: true,
        updatedAt: serverTimestamp(),
      });
      opCount += 1;
      lessonsCount += 1;

      const edgeId = `pl-${lesson.id}`;
      batch.set(doc(db, 'path_lessons', edgeId), {
        id: edgeId,
        pathId: pathItem.id,
        lessonId: lesson.id,
        order: lesson.order,
        published: true,
      });
      opCount += 1;
      pathLessonsCount += 1;
      await flushIfNeeded();
    }

    const projectId = `proj-${pathItem.id}`;
    batch.set(doc(db, 'projects', projectId), {
      id: projectId,
      slug: pathItem.project.slug.slice(0, 200),
      moduleId: pathItem.moduleId,
      pathId: pathItem.id,
      title: clampString(pathItem.project.title, 200),
      summary: clampString(pathItem.project.summary, 800),
      deliverables: pathItem.project.deliverables.slice(0, 12).map((d) => clampString(d, 300)),
      status: pathItem.project.status,
      published: true,
      updatedAt: serverTimestamp(),
    });
    opCount += 1;
    projectsCount += 1;
    await flushIfNeeded();
  }

  // 3. Initial honest announcement post in posts collection
  batch.set(doc(db, 'posts', 'post-welcome-aimultinexa'), {
    id: 'post-welcome-aimultinexa',
    slug: 'welcome-to-aimultinexa',
    title: 'Welcome to AIMultiNexa',
    excerpt: 'Introducing the 10-module roadmap and phased open-source build plan.',
    body: 'AIMultiNexa is being built in public across six structured phases. Phase 1 delivers the Learning Constellation 3D hero, 10 core modules with 30 roadmaps, and live GitHub repository integration. Firestore collections are now initialized for upcoming lessons, progress tracking, and articles.',
    authorUid: adminUid,
    status: 'Published',
    published: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  opCount += 1;

  // 4. Write sentinel document so future visits skip seeding
  batch.set(doc(db, 'system_meta', CURRICULUM_SENTINEL_DOC), {
    initialized: true,
    version: CURRICULUM_SCHEMA_VERSION,
    modulesCount: CORE_MODULES.length,
    pathsCount: LEARNING_PATHS.length,
    lessonsCount,
    projectsCount,
    updatedAt: serverTimestamp(),
  });
  opCount += 1;

  await flushIfNeeded(true);

  return {
    alreadyInitialized: false,
    modulesCount: CORE_MODULES.length,
    pathsCount: LEARNING_PATHS.length,
    coursesCount: CORE_MODULES.length,
    lessonsCount,
    pathLessonsCount,
    projectsCount,
  };
}
