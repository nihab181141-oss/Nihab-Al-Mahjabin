import type { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

export const ADMIN_EMAIL = 'nihabalmahjabin@gmail.com';

export const PHOTO_LIMITS = {
  titleMin: 1,
  titleMax: 120,
  imageUrlMin: 10,
  imageUrlMax: 2048,
  descriptionMax: 600,
  capturedDateMax: 32,
  categoryNameMin: 1,
  categoryNameMax: 60,
  categorySlugMax: 80,
} as const;

export const IMAGE_URL_PATTERN = /^https?:\/\/.+/;
export const CATEGORY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const CAPTURED_DATE_PATTERN = /^(|\d{4}-\d{2}-\d{2})$/;

const INITIAL_CATEGORY_SEED = [
  'Nature',
  'Architecture',
  'Vintage',
  'Animals',
  'Birds',
  'Street Photography',
  'Landscape',
  'Others',
] as const;

export interface PhotoCategory {
  id: string;
  name: string;
  slug: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface PhotoEntry {
  id: string;
  title: string;
  imageUrl: string;
  categoryId: string;
  description: string;
  capturedDate: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface PhotoInput {
  title: string;
  imageUrl: string;
  categoryId: string;
  description: string;
  capturedDate: string;
}

export function isAuthorizedAdmin(user: User | null | undefined): boolean {
  if (!user) return false;
  return (
    user.emailVerified === true &&
    typeof user.email === 'string' &&
    user.email.toLowerCase() === ADMIN_EMAIL
  );
}

export function slugifyCategoryName(name: string): string {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, PHOTO_LIMITS.categorySlugMax);
  return base || 'category';
}

export function validateImageUrl(rawUrl: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = rawUrl.trim();
  if (!normalized) {
    return { valid: false, normalized, error: 'Image URL is required.' };
  }
  if (normalized.length < PHOTO_LIMITS.imageUrlMin || normalized.length > PHOTO_LIMITS.imageUrlMax) {
    return {
      valid: false,
      normalized,
      error: `Image URL must be between ${PHOTO_LIMITS.imageUrlMin} and ${PHOTO_LIMITS.imageUrlMax} characters.`,
    };
  }
  if (!IMAGE_URL_PATTERN.test(normalized)) {
    return { valid: false, normalized, error: 'Image URL must start with https:// or http://' };
  }
  try {
    const parsed = new URL(normalized);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, normalized, error: 'Enter a complete public image URL with a valid domain.' };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized, error: 'Enter a valid URL format.' };
  }
}

export function validatePhotoInput(input: PhotoInput): { ok: true; clean: PhotoInput } | { ok: false; error: string } {
  const title = input.title.trim();
  if (title.length < PHOTO_LIMITS.titleMin || title.length > PHOTO_LIMITS.titleMax) {
    return {
      ok: false,
      error: `Photograph title must be between 1 and ${PHOTO_LIMITS.titleMax} characters.`,
    };
  }

  const urlCheck = validateImageUrl(input.imageUrl);
  if (!urlCheck.valid) {
    return { ok: false, error: urlCheck.error || 'Invalid image URL.' };
  }

  const categoryId = input.categoryId.trim();
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(categoryId)) {
    return { ok: false, error: 'Please select a valid category.' };
  }

  const description = input.description.trim();
  if (description.length > PHOTO_LIMITS.descriptionMax) {
    return {
      ok: false,
      error: `Description must be ${PHOTO_LIMITS.descriptionMax} characters or fewer.`,
    };
  }

  const capturedDate = input.capturedDate.trim();
  if (capturedDate.length > PHOTO_LIMITS.capturedDateMax || !CAPTURED_DATE_PATTERN.test(capturedDate)) {
    return { ok: false, error: 'Date must be empty or formatted as YYYY-MM-DD.' };
  }

  return {
    ok: true,
    clean: {
      title,
      imageUrl: urlCheck.normalized,
      categoryId,
      description,
      capturedDate,
    },
  };
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

function createSafeId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export async function fetchCategoriesOnce(): Promise<PhotoCategory[]> {
  const path = 'categories';
  try {
    const q = query(collection(db, path), orderBy('name', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        name: String(data.name || ''),
        slug: String(data.slug || ''),
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPhotosOnce(maxItems = 120): Promise<PhotoEntry[]> {
  const path = 'photos';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        title: String(data.title || ''),
        imageUrl: String(data.imageUrl || ''),
        categoryId: String(data.categoryId || ''),
        description: String(data.description || ''),
        capturedDate: String(data.capturedDate || ''),
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribePhotographyGallery(
  onCategories: (categories: PhotoCategory[]) => void,
  onPhotos: (photos: PhotoEntry[]) => void,
  onError?: (err: Error) => void,
  maxPhotos = 150
): () => void {
  const categoriesQuery = query(collection(db, 'categories'), orderBy('name', 'asc'), limit(100));
  const photosQuery = query(collection(db, 'photos'), orderBy('createdAt', 'desc'), limit(maxPhotos));

  const unsubCats = onSnapshot(
    categoriesQuery,
    (snapshot) => {
      const list: PhotoCategory[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: String(data.name || ''),
          slug: String(data.slug || ''),
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        };
      });
      onCategories(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'categories');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );

  const unsubPhotos = onSnapshot(
    photosQuery,
    (snapshot) => {
      const list: PhotoEntry[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          title: String(data.title || ''),
          imageUrl: String(data.imageUrl || ''),
          categoryId: String(data.categoryId || ''),
          description: String(data.description || ''),
          capturedDate: String(data.capturedDate || ''),
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        };
      });
      onPhotos(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'photos');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );

  return () => {
    unsubCats();
    unsubPhotos();
  };
}

function assertAdminSession(): void {
  if (!isAuthorizedAdmin(auth.currentUser)) {
    throw new Error('Unauthorized: Administrator Google account required.');
  }
}

export async function ensureInitialCategoriesForAdmin(): Promise<boolean> {
  assertAdminSession();
  const sentinelRef = doc(db, 'photographyMeta', 'init');
  let sentinelExists = false;
  try {
    const sentinelSnap = await getDoc(sentinelRef);
    sentinelExists = sentinelSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'photographyMeta/init');
  }

  if (sentinelExists) return false;

  try {
    const existingSnap = await getDocs(query(collection(db, 'categories'), limit(100)));
    const existingSlugs = new Set(
      existingSnap.docs.map((docSnap) => String(docSnap.data().slug || '').toLowerCase())
    );

    const batch = writeBatch(db);
    let createdCount = 0;

    for (const categoryName of INITIAL_CATEGORY_SEED) {
      const slug = slugifyCategoryName(categoryName);
      if (existingSlugs.has(slug)) continue;
      const catRef = doc(db, 'categories', `cat-${slug}`);
      batch.set(catRef, {
        name: categoryName,
        slug,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      createdCount++;
    }

    batch.set(sentinelRef, {
      initialized: true,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return createdCount > 0;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function createCategory(rawName: string, existingCategories: PhotoCategory[]): Promise<string> {
  assertAdminSession();
  const name = rawName.trim();
  if (name.length < PHOTO_LIMITS.categoryNameMin || name.length > PHOTO_LIMITS.categoryNameMax) {
    throw new Error(`Category name must be between 1 and ${PHOTO_LIMITS.categoryNameMax} characters.`);
  }

  const slug = slugifyCategoryName(name);
  if (!CATEGORY_SLUG_PATTERN.test(slug)) {
    throw new Error('Category name must include letters or numbers.');
  }

  const duplicate = existingCategories.find(
    (cat) => cat.slug.toLowerCase() === slug || cat.name.toLowerCase() === name.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`A category named "${duplicate.name}" already exists.`);
  }

  const id = createSafeId('cat');
  const path = `categories/${id}`;
  try {
    await setDoc(doc(db, 'categories', id), {
      name,
      slug,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCategory(
  categoryId: string,
  rawName: string,
  existingCategories: PhotoCategory[]
): Promise<void> {
  assertAdminSession();
  const name = rawName.trim();
  if (name.length < PHOTO_LIMITS.categoryNameMin || name.length > PHOTO_LIMITS.categoryNameMax) {
    throw new Error(`Category name must be between 1 and ${PHOTO_LIMITS.categoryNameMax} characters.`);
  }

  const slug = slugifyCategoryName(name);
  if (!CATEGORY_SLUG_PATTERN.test(slug)) {
    throw new Error('Category name must include letters or numbers.');
  }

  const duplicate = existingCategories.find(
    (cat) =>
      cat.id !== categoryId &&
      (cat.slug.toLowerCase() === slug || cat.name.toLowerCase() === name.toLowerCase())
  );
  if (duplicate) {
    throw new Error(`Another category named "${duplicate.name}" already exists.`);
  }

  const path = `categories/${categoryId}`;
  try {
    await updateDoc(doc(db, 'categories', categoryId), {
      name,
      slug,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export type CategoryDeletionAction =
  | { mode: 'reassign'; targetCategoryId: string }
  | { mode: 'delete-photos' };

export async function deleteCategorySafely(
  categoryId: string,
  action: CategoryDeletionAction
): Promise<number> {
  assertAdminSession();
  if (action.mode === 'reassign' && action.targetCategoryId === categoryId) {
    throw new Error('Please choose a different target category.');
  }

  try {
    const associatedSnap = await getDocs(
      query(collection(db, 'photos'), where('categoryId', '==', categoryId), limit(500))
    );

    const docs = associatedSnap.docs;
    const chunkSize = 400;
    for (let i = 0; i < docs.length; i += chunkSize) {
      const batch = writeBatch(db);
      const slice = docs.slice(i, i + chunkSize);
      for (const photoDoc of slice) {
        if (action.mode === 'reassign') {
          batch.update(photoDoc.ref, {
            categoryId: action.targetCategoryId,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.delete(photoDoc.ref);
        }
      }
      await batch.commit();
    }

    await deleteDoc(doc(db, 'categories', categoryId));
    return docs.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
}

export async function createPhoto(input: PhotoInput): Promise<string> {
  assertAdminSession();
  const validation = validatePhotoInput(input);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const id = createSafeId('photo');
  const path = `photos/${id}`;
  try {
    await setDoc(doc(db, 'photos', id), {
      title: validation.clean.title,
      imageUrl: validation.clean.imageUrl,
      categoryId: validation.clean.categoryId,
      description: validation.clean.description,
      capturedDate: validation.clean.capturedDate,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePhoto(photoId: string, input: PhotoInput): Promise<void> {
  assertAdminSession();
  const validation = validatePhotoInput(input);
  if (!validation.ok) {
    throw new Error(validation.error);
  }

  const path = `photos/${photoId}`;
  try {
    await updateDoc(doc(db, 'photos', photoId), {
      title: validation.clean.title,
      imageUrl: validation.clean.imageUrl,
      categoryId: validation.clean.categoryId,
      description: validation.clean.description,
      capturedDate: validation.clean.capturedDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePhoto(photoId: string): Promise<void> {
  assertAdminSession();
  const path = `photos/${photoId}`;
  try {
    await deleteDoc(doc(db, 'photos', photoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
