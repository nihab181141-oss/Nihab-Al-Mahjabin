import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Camera,
  CheckCircle2,
  ExternalLink,
  FolderPlus,
  Image as ImageIcon,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND } from '../data/portfolio';
import { auth, googleProvider } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  PHOTO_LIMITS,
  createCategory,
  createPhoto,
  deleteCategorySafely,
  deletePhoto,
  ensureInitialCategoriesForAdmin,
  isAuthorizedAdmin,
  slugifyCategoryName,
  subscribePhotographyGallery,
  updateCategory,
  updatePhoto,
  validateImageUrl,
  type PhotoCategory,
  type PhotoEntry,
} from '../lib/photographyService';
import { SeoHead } from './SeoHead';

interface PhotographyAdminPageProps {
  onNavigateHome: () => void;
  onNavigatePhotography: () => void;
}

type AdminTab = 'photos' | 'categories';
type PreviewStatus = 'idle' | 'loading' | 'ready' | 'error';

function parseReadableFirebaseError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Google Sign-In is not yet authorized for "${host}". Add "${host}" in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
  }
  if (raw.includes('auth/popup-blocked')) {
    return 'Sign-in popup was blocked by your browser. Please allow popups for this site and tap Continue with Google again.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google Sign-In was cancelled before completing.';
  }
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      if (parsed.error.toLowerCase().includes('permission')) {
        return 'Permission denied. Confirm you are signed in with your verified administrator Google account.';
      }
      return parsed.error;
    }
  } catch {
    // Plain error message
  }
  return raw || 'Something went wrong. Please try again.';
}

export function PhotographyAdminPage({
  onNavigateHome,
  onNavigatePhotography,
}: PhotographyAdminPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('photos');
  const [categories, setCategories] = useState<PhotoCategory[]>([]);
  const [photos, setPhotos] = useState<PhotoEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Add / Edit Photograph Form State
  const formRef = useRef<HTMLDivElement>(null);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [capturedDate, setCapturedDate] = useState('');
  const [previewStatus, setPreviewStatus] = useState<PreviewStatus>('idle');
  const [previewDimensions, setPreviewDimensions] = useState<string>('');
  const [savingPhoto, setSavingPhoto] = useState(false);

  // Manage Photos Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('all');

  // Photo Deletion Modal
  const [photoToDelete, setPhotoToDelete] = useState<PhotoEntry | null>(null);
  const [deletingPhoto, setDeletingPhoto] = useState(false);

  // Category CRUD State
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');
  const [savingCategoryEdit, setSavingCategoryEdit] = useState(false);

  // Safe Category Deletion Modal
  const [categoryToDelete, setCategoryToDelete] = useState<PhotoCategory | null>(null);
  const [deleteCatMode, setDeleteCatMode] = useState<'reassign' | 'delete-photos'>('reassign');
  const [reassignTargetId, setReassignTargetId] = useState('');
  const [confirmCascadeDelete, setConfirmCascadeDelete] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState(false);

  const isAdmin = isAuthorizedAdmin(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let mounted = true;
    setDataLoading(true);

    ensureInitialCategoriesForAdmin()
      .then((seeded) => {
        if (mounted && seeded) {
          setFeedback({
            type: 'success',
            message: 'Initialized your 8 default photography categories.',
          });
        }
      })
      .catch((err) => {
        if (mounted) {
          setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
        }
      });

    const unsubscribe = subscribePhotographyGallery(
      (nextCats) => {
        if (!mounted) return;
        setCategories(nextCats);
        setDataLoading(false);
      },
      (nextPhotos) => {
        if (!mounted) return;
        setPhotos(nextPhotos);
        setDataLoading(false);
      },
      (err) => {
        if (!mounted) return;
        setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
        setDataLoading(false);
      },
      250
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (categories.length > 0 && !categories.some((cat) => cat.id === categoryId)) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  const urlCheck = useMemo(() => validateImageUrl(imageUrl), [imageUrl]);

  useEffect(() => {
    if (!imageUrl.trim()) {
      setPreviewStatus('idle');
      setPreviewDimensions('');
      return;
    }
    if (!urlCheck.valid) {
      setPreviewStatus('error');
      setPreviewDimensions('');
      return;
    }
    setPreviewStatus('loading');
    setPreviewDimensions('');
  }, [imageUrl, urlCheck.valid, urlCheck.normalized]);

  const categoryNameById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat.name])),
    [categories]
  );

  const countByCategoryId = useMemo(() => {
    const counts = new Map<string, number>();
    for (const photo of photos) {
      counts.set(photo.categoryId, (counts.get(photo.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return photos.filter((photo) => {
      const matchesCat = filterCategoryId === 'all' || photo.categoryId === filterCategoryId;
      if (!matchesCat) return false;
      if (!q) return true;
      const catName = (categoryNameById.get(photo.categoryId) || '').toLowerCase();
      return (
        photo.title.toLowerCase().includes(q) ||
        photo.description.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });
  }, [photos, filterCategoryId, searchQuery, categoryNameById]);

  const recentPhotos = useMemo(() => photos.slice(0, 4), [photos]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(parseReadableFirebaseError(err));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setFeedback(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  };

  const resetPhotoForm = () => {
    setEditingPhotoId(null);
    setTitle('');
    setImageUrl('');
    setDescription('');
    setCapturedDate('');
    if (categories.length > 0) {
      setCategoryId(categories[0].id);
    }
    setPreviewStatus('idle');
    setPreviewDimensions('');
  };

  const handleStartEditPhoto = (photo: PhotoEntry) => {
    setActiveTab('photos');
    setEditingPhotoId(photo.id);
    setTitle(photo.title);
    setImageUrl(photo.imageUrl);
    setCategoryId(photo.categoryId);
    setDescription(photo.description);
    setCapturedDate(photo.capturedDate);
    setFeedback(null);
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSubmitPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!urlCheck.valid) {
      setFeedback({ type: 'error', message: urlCheck.error || 'Please enter a valid image URL.' });
      return;
    }

    if (previewStatus === 'error') {
      setFeedback({
        type: 'error',
        message: 'The pasted image URL could not load. Verify that the link points directly to a public image file.',
      });
      return;
    }

    setSavingPhoto(true);
    try {
      if (editingPhotoId) {
        await updatePhoto(editingPhotoId, {
          title,
          imageUrl: urlCheck.normalized,
          categoryId,
          description,
          capturedDate,
        });
        setFeedback({ type: 'success', message: `Updated "${title.trim()}".` });
      } else {
        await createPhoto({
          title,
          imageUrl: urlCheck.normalized,
          categoryId,
          description,
          capturedDate,
        });
        setFeedback({
          type: 'success',
          message: `Published "${title.trim()}" to your public Photography page.`,
        });
      }
      resetPhotoForm();
    } catch (err) {
      setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleConfirmDeletePhoto = async () => {
    if (!photoToDelete) return;
    setDeletingPhoto(true);
    setFeedback(null);
    try {
      await deletePhoto(photoToDelete.id);
      if (editingPhotoId === photoToDelete.id) {
        resetPhotoForm();
      }
      setFeedback({ type: 'success', message: `Deleted "${photoToDelete.title}".` });
      setPhotoToDelete(null);
    } catch (err) {
      setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
    } finally {
      setDeletingPhoto(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setAddingCategory(true);
    try {
      await createCategory(newCategoryName, categories);
      setFeedback({ type: 'success', message: `Created category "${newCategoryName.trim()}".` });
      setNewCategoryName('');
    } catch (err) {
      setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
    } finally {
      setAddingCategory(false);
    }
  };

  const handleSaveCategoryEdit = async (catId: string) => {
    setFeedback(null);
    setSavingCategoryEdit(true);
    try {
      await updateCategory(catId, editingCatName, categories);
      setFeedback({ type: 'success', message: `Renamed category to "${editingCatName.trim()}".` });
      setEditingCatId(null);
      setEditingCatName('');
    } catch (err) {
      setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
    } finally {
      setSavingCategoryEdit(false);
    }
  };

  const openDeleteCategoryModal = (cat: PhotoCategory) => {
    const others = categories.filter((item) => item.id !== cat.id);
    setCategoryToDelete(cat);
    setConfirmCascadeDelete(false);
    if (others.length > 0) {
      setDeleteCatMode('reassign');
      setReassignTargetId(others[0].id);
    } else {
      setDeleteCatMode('delete-photos');
      setReassignTargetId('');
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!categoryToDelete) return;
    const associatedCount = countByCategoryId.get(categoryToDelete.id) ?? 0;

    if (associatedCount > 0 && deleteCatMode === 'delete-photos' && !confirmCascadeDelete) {
      return;
    }

    setDeletingCategory(true);
    setFeedback(null);
    try {
      const affected = await deleteCategorySafely(
        categoryToDelete.id,
        deleteCatMode === 'reassign' && reassignTargetId
          ? { mode: 'reassign', targetCategoryId: reassignTargetId }
          : { mode: 'delete-photos' }
      );
      const msg =
        affected > 0 && deleteCatMode === 'reassign'
          ? `Deleted "${categoryToDelete.name}" and safely reassigned ${affected} photograph(s).`
          : affected > 0
            ? `Deleted "${categoryToDelete.name}" and ${affected} associated photograph(s).`
            : `Deleted empty category "${categoryToDelete.name}".`;
      setFeedback({ type: 'success', message: msg });
      setCategoryToDelete(null);
    } catch (err) {
      setFeedback({ type: 'error', message: parseReadableFirebaseError(err) });
    } finally {
      setDeletingCategory(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`Photography Admin | ${BRAND.name}`}
        description="Private administrator CMS for managing personal photography collections and categories."
        path="/admin/photography"
        type="profile"
      />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div className="mx-auto max-w-[1200px] px-4 pt-8 pb-20 sm:px-7 sm:pt-12 sm:pb-24 lg:px-10">
          {/* Top Navigation Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <a
              href="/photography"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePhotography();
              }}
              className="inline-flex min-h-[40px] items-center gap-2 text-[13.5px] font-semibold text-[#0c2d48] hover:underline underline-offset-4"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Public Photography</span>
            </a>

            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex min-h-[40px] items-center text-[13.5px] font-semibold text-[#111318]/75 hover:text-[#0c2d48] cursor-pointer"
            >
              Portfolio Home
            </button>
          </div>

          {!authReady ? (
            <div className="mt-12 glass-card-sheen rounded-[24px] border border-white/30 bg-white/70 backdrop-blur-md p-10 text-center">
              <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#0c2d48]" aria-hidden="true" />
              <p className="mt-3 text-[15px] font-semibold text-[#111318]">
                Checking administrator session...
              </p>
            </div>
          ) : !user ? (
            /* Sign-In Gate */
            <div className="mx-auto mt-10 max-w-lg glass-card-sheen rounded-[28px] border border-white/35 bg-white/80 backdrop-blur-md p-6 sm:p-10 text-center shadow-[0_20px_50px_-24px_rgba(12,45,72,0.28)]">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0c2d48]/10 text-[#0c2d48]">
                <Camera className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#0c2d48]">
                Private Owner CMS
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-heading)] text-[28px] sm:text-[34px] font-extrabold tracking-tight text-[#111318]">
                Photography Admin Portal
              </h1>
              <p className="mt-3 text-[14.5px] sm:text-[15.5px] leading-[1.7] text-[#475569]">
                Sign in with your authorized Google account to publish photographs, manage image URLs, and organize gallery categories.
              </p>

              {authError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/8 p-3.5 text-left text-[13.5px] font-medium text-[#991B1B]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleSignIn}
                className="mt-7 inline-flex h-[48px] w-full items-center justify-center gap-3 rounded-full bg-[#111318] px-6 text-[14.5px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(17,19,24,0.45)] transition-all hover:bg-[#1f242d] disabled:opacity-60 cursor-pointer"
              >
                {authBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.5 12.27c0-.85-.08-1.67-.22-2.46H12v4.65h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.82Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
                    />
                  </svg>
                )}
                <span>{authBusy ? 'Signing in...' : 'Continue with Google'}</span>
              </button>

              <p className="mt-4 text-[12.5px] font-medium text-[#64748B]">
                Protected access · Only {ADMIN_EMAIL} is authorized.
              </p>
            </div>
          ) : !isAdmin ? (
            /* Rejected Unauthorized Google Account */
            <div className="mx-auto mt-10 max-w-lg glass-card-sheen rounded-[28px] border border-[#DC2626]/30 bg-white/85 backdrop-blur-md p-6 sm:p-10 text-center shadow-[0_20px_50px_-24px_rgba(12,45,72,0.28)]">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DC2626]/12 text-[#DC2626]">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-[family-name:var(--font-heading)] text-[26px] sm:text-[30px] font-extrabold text-[#111318]">
                Access Denied
              </h1>
              <p className="mt-2.5 text-[14.5px] sm:text-[15.5px] leading-[1.7] text-[#475569]">
                Signed in as{' '}
                <strong className="font-semibold text-[#111318]">
                  {user.email || 'Unknown account'}
                </strong>
                . Only the verified administrator account ({ADMIN_EMAIL}) may access or modify photography records.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={handleSignOut}
                  className="inline-flex h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#111318] px-6 text-[14px] font-semibold text-white hover:bg-[#1f242d] cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out &amp; Switch Account</span>
                </button>
                <button
                  type="button"
                  onClick={onNavigatePhotography}
                  className="inline-flex h-[46px] w-full sm:w-auto items-center justify-center rounded-full border border-[#111318]/15 bg-white px-6 text-[14px] font-semibold text-[#111318] hover:bg-[#EDF4F7] cursor-pointer"
                >
                  View Public Gallery
                </button>
              </div>
            </div>
          ) : (
            /* Authorized Administrator Dashboard */
            <div className="mt-6 space-y-6 sm:space-y-8">
              {/* Admin Header Bar */}
              <div className="glass-card-sheen rounded-[24px] sm:rounded-[28px] border border-white/35 bg-white/75 backdrop-blur-md p-5 sm:p-7 shadow-[0_14px_36px_-22px_rgba(12,45,72,0.22)]">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#0c2d48]">
                      <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                      <span>Verified Admin Session · {user.email}</span>
                    </div>
                    <h1 className="mt-1.5 font-[family-name:var(--font-heading)] text-[26px] sm:text-[34px] font-extrabold tracking-tight text-[#111318]">
                      Photography Admin Studio
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href="/photography"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePhotography();
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#111318]/15 bg-white px-4 text-[13.5px] font-semibold text-[#111318] hover:bg-[#EDF4F7]"
                    >
                      <ExternalLink className="h-4 w-4 text-[#0c2d48]" aria-hidden="true" />
                      <span>Public Gallery</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={authBusy}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#111318]/15 bg-white px-4 text-[13.5px] font-semibold text-[#111318] hover:bg-[#FEE2E2] hover:border-[#DC2626]/30 hover:text-[#991B1B] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>

                {/* Overview KPIs */}
                <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#111318]/10 bg-white/80 p-4">
                    <p className="text-[12px] font-semibold text-[#475569]">Total Photographs</p>
                    <p className="mt-1 font-[family-name:var(--font-heading)] text-[28px] font-extrabold text-[#111318] tabular-nums">
                      {photos.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#111318]/10 bg-white/80 p-4">
                    <p className="text-[12px] font-semibold text-[#475569]">Active Categories</p>
                    <p className="mt-1 font-[family-name:var(--font-heading)] text-[28px] font-extrabold text-[#111318] tabular-nums">
                      {categories.length}
                    </p>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-[#111318]/10 bg-white/80 p-4">
                    <p className="text-[12px] font-semibold text-[#475569]">Quick Publish</p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('photos');
                        resetPhotoForm();
                        window.requestAnimationFrame(() => {
                          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        });
                      }}
                      className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#111318] px-4 text-[13.5px] font-semibold text-white hover:bg-[#1f242d] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add Photograph</span>
                    </button>
                  </div>
                </div>

                {/* Recently Added Strip */}
                {recentPhotos.length > 0 && (
                  <div className="mt-5 border-t border-[#111318]/10 pt-4">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#0c2d48]">
                      Recently Added
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {recentPhotos.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleStartEditPhoto(item)}
                          className="group flex items-center gap-2.5 rounded-xl border border-[#111318]/10 bg-white/85 p-2 text-left transition-colors hover:border-[#0c2d48]/40 cursor-pointer"
                        >
                          <img
                            src={item.imageUrl}
                            alt=""
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 shrink-0 rounded-lg object-cover bg-[#DCEAF1]"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[12.5px] font-bold text-[#111318]">
                              {item.title}
                            </p>
                            <p className="truncate text-[11px] font-medium text-[#475569]">
                              {categoryNameById.get(item.categoryId) || 'Uncategorized'}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Feedback Banner */}
              {feedback && (
                <div
                  role="status"
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-[14px] font-semibold shadow-sm ${
                    feedback.type === 'success'
                      ? 'border-[#16A34A]/30 bg-white/95 text-[#166534]'
                      : 'border-[#DC2626]/30 bg-white/95 text-[#991B1B]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedback(null)}
                    aria-label="Dismiss notification"
                    className="rounded-lg p-1 hover:bg-black/5 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Mobile-Friendly Segmented Navigation */}
              <div
                role="tablist"
                aria-label="Admin sections"
                className="inline-flex w-full sm:w-auto items-center gap-1.5 rounded-2xl border border-white/35 bg-white/40 backdrop-blur-md p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'photos'}
                  onClick={() => setActiveTab('photos')}
                  className={`flex-1 sm:flex-none min-h-[44px] rounded-xl px-5 text-[14px] font-semibold transition-all cursor-pointer tabular-nums ${
                    activeTab === 'photos'
                      ? 'bg-[#111318] text-white shadow-sm'
                      : 'text-[#111318] hover:bg-white/60'
                  }`}
                >
                  Photographs ({photos.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'categories'}
                  onClick={() => setActiveTab('categories')}
                  className={`flex-1 sm:flex-none min-h-[44px] rounded-xl px-5 text-[14px] font-semibold transition-all cursor-pointer tabular-nums ${
                    activeTab === 'categories'
                      ? 'bg-[#111318] text-white shadow-sm'
                      : 'text-[#111318] hover:bg-white/60'
                  }`}
                >
                  Categories ({categories.length})
                </button>
              </div>

              {activeTab === 'photos' ? (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                  {/* Add / Edit Photograph Form */}
                  <div
                    ref={formRef}
                    className="lg:col-span-5 glass-card-sheen rounded-[24px] border border-white/35 bg-white/85 backdrop-blur-md p-5 sm:p-7 shadow-[0_14px_36px_-22px_rgba(12,45,72,0.22)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-[family-name:var(--font-heading)] text-[20px] sm:text-[22px] font-extrabold text-[#111318]">
                        {editingPhotoId ? 'Edit Photograph' : 'Add New Photograph'}
                      </h2>
                      {editingPhotoId && (
                        <button
                          type="button"
                          onClick={resetPhotoForm}
                          className="text-[13px] font-semibold text-[#0c2d48] hover:underline cursor-pointer"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleSubmitPhoto} className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="photo-title"
                          className="block text-[13px] font-bold text-[#111318]"
                        >
                          Photograph Title <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="photo-title"
                          type="text"
                          required
                          maxLength={PHOTO_LIMITS.titleMax}
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g., Golden Hour Heron Over Still Water"
                          className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[14.5px] text-[#111318] placeholder:text-[#94A3B8] focus:border-[#0c2d48] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="photo-url"
                          className="block text-[13px] font-bold text-[#111318]"
                        >
                          Image URL <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="photo-url"
                          type="url"
                          required
                          maxLength={PHOTO_LIMITS.imageUrlMax}
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="https://example.com/my-photo.jpg"
                          className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[14px] text-[#111318] placeholder:text-[#94A3B8] focus:border-[#0c2d48] focus:outline-none"
                        />
                        {imageUrl.trim() && !urlCheck.valid && (
                          <p className="mt-1.5 text-[12.5px] font-medium text-[#DC2626]">
                            {urlCheck.error}
                          </p>
                        )}
                      </div>

                      {/* Live Image Preview Container */}
                      <div className="overflow-hidden rounded-2xl border border-[#111318]/12 bg-[#EDF4F7]">
                        {previewStatus === 'idle' ? (
                          <div className="flex aspect-[16/10] flex-col items-center justify-center p-4 text-center text-[#64748B]">
                            <ImageIcon className="h-7 w-7 opacity-65" aria-hidden="true" />
                            <p className="mt-2 text-[13px] font-medium">
                              Paste an image URL above to preview before publishing
                            </p>
                          </div>
                        ) : !urlCheck.valid ? (
                          <div className="flex aspect-[16/10] flex-col items-center justify-center p-4 text-center text-[#991B1B] bg-[#FEF2F2]">
                            <AlertCircle className="h-6 w-6" aria-hidden="true" />
                            <p className="mt-1.5 text-[13px] font-semibold">
                              {urlCheck.error}
                            </p>
                          </div>
                        ) : (
                          <div className="relative aspect-[16/10] w-full bg-[#DCEAF1]">
                            {previewStatus === 'loading' && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#0c2d48]">
                                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                                <span className="text-[12.5px] font-semibold">
                                  Loading preview...
                                </span>
                              </div>
                            )}

                            {previewStatus === 'error' ? (
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#FEF2F2] p-4 text-center text-[#991B1B]">
                                <AlertCircle className="h-6 w-6" aria-hidden="true" />
                                <p className="text-[13px] font-semibold">
                                  Could not load image from this URL.
                                </p>
                                <p className="text-[12px] text-[#B91C1C]/80">
                                  Make sure it is a direct, publicly accessible image URL.
                                </p>
                              </div>
                            ) : (
                              <img
                                key={urlCheck.normalized}
                                src={urlCheck.normalized}
                                alt="Live photograph preview"
                                referrerPolicy="no-referrer"
                                onLoad={(e) => {
                                  const target = e.currentTarget;
                                  setPreviewDimensions(
                                    `${target.naturalWidth} × ${target.naturalHeight}`
                                  );
                                  setPreviewStatus('ready');
                                }}
                                onError={() => {
                                  setPreviewDimensions('');
                                  setPreviewStatus('error');
                                }}
                                className={`h-full w-full object-contain transition-opacity duration-200 ${
                                  previewStatus === 'ready' ? 'opacity-100' : 'opacity-0'
                                }`}
                              />
                            )}

                            {previewStatus === 'ready' && previewDimensions && (
                              <div className="absolute right-2.5 bottom-2.5 rounded-lg bg-[#111318]/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-white tabular-nums">
                                {previewDimensions}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="photo-category"
                          className="block text-[13px] font-bold text-[#111318]"
                        >
                          Category <span className="text-[#DC2626]">*</span>
                        </label>
                        {categories.length === 0 ? (
                          <p className="mt-1.5 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-3 text-[13px] font-medium text-[#92400E]">
                            No categories available. Switch to the Categories tab to create one first.
                          </p>
                        ) : (
                          <select
                            id="photo-category"
                            required
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[14.5px] font-medium text-[#111318] focus:border-[#0c2d48] focus:outline-none"
                          >
                            {categories.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="photo-description"
                          className="block text-[13px] font-bold text-[#111318]"
                        >
                          Description / Caption <span className="font-normal text-[#64748B]">(Optional)</span>
                        </label>
                        <textarea
                          id="photo-description"
                          rows={3}
                          maxLength={PHOTO_LIMITS.descriptionMax}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Where this was captured, lighting notes, or a short story..."
                          className="mt-1.5 w-full rounded-xl border border-[#111318]/15 bg-white p-3.5 text-[14px] text-[#111318] placeholder:text-[#94A3B8] focus:border-[#0c2d48] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="photo-date"
                          className="block text-[13px] font-bold text-[#111318]"
                        >
                          Date Captured <span className="font-normal text-[#64748B]">(Optional)</span>
                        </label>
                        <div className="relative mt-1.5">
                          <input
                            id="photo-date"
                            type="date"
                            value={capturedDate}
                            onChange={(e) => setCapturedDate(e.target.value)}
                            className="w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[14px] text-[#111318] focus:border-[#0c2d48] focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingPhoto || categories.length === 0}
                        className="inline-flex h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-6 text-[14.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(17,19,24,0.45)] transition-all hover:bg-[#1f242d] disabled:opacity-55 cursor-pointer"
                      >
                        {savingPhoto && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                        <span>
                          {savingPhoto
                            ? editingPhotoId
                              ? 'Saving Changes...'
                              : 'Publishing...'
                            : editingPhotoId
                              ? 'Save Changes'
                              : 'Publish Photograph'}
                        </span>
                      </button>
                    </form>
                  </div>

                  {/* Manage Published Photographs */}
                  <div className="lg:col-span-7 glass-card-sheen rounded-[24px] border border-white/35 bg-white/80 backdrop-blur-md p-5 sm:p-7 shadow-[0_14px_36px_-22px_rgba(12,45,72,0.22)]">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <h2 className="font-[family-name:var(--font-heading)] text-[20px] sm:text-[22px] font-extrabold text-[#111318]">
                        Published Photographs
                      </h2>
                      <span className="font-mono text-[12px] font-semibold text-[#0c2d48] tabular-nums">
                        Showing {filteredPhotos.length} of {photos.length}
                      </span>
                    </div>

                    {/* Search & Category Filter */}
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="relative">
                        <Search
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search title or caption..."
                          aria-label="Search published photographs"
                          className="w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white pl-10 pr-3.5 text-[14px] text-[#111318] placeholder:text-[#94A3B8] focus:border-[#0c2d48] focus:outline-none"
                        />
                      </div>

                      <select
                        value={filterCategoryId}
                        onChange={(e) => setFilterCategoryId(e.target.value)}
                        aria-label="Filter managed photographs by category"
                        className="w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[14px] font-medium text-[#111318] focus:border-[#0c2d48] focus:outline-none"
                      >
                        <option value="all">All Categories ({photos.length})</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name} ({countByCategoryId.get(cat.id) ?? 0})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mt-5 space-y-3.5">
                      {dataLoading ? (
                        <div className="space-y-3">
                          {[1, 2, 3].map((n) => (
                            <div key={n} className="h-24 animate-pulse rounded-2xl bg-[#EDF4F7]" />
                          ))}
                        </div>
                      ) : filteredPhotos.length === 0 ? (
                        <div className="rounded-2xl border border-[#111318]/10 bg-[#EDF4F7]/65 p-8 text-center">
                          <Camera className="mx-auto h-6 w-6 text-[#0c2d48]/60" aria-hidden="true" />
                          <p className="mt-2.5 text-[14.5px] font-semibold text-[#111318]">
                            {photos.length === 0
                              ? 'No photographs published yet'
                              : 'No matching photographs found'}
                          </p>
                          <p className="mt-1 text-[13px] text-[#475569]">
                            {photos.length === 0
                              ? 'Paste an image URL in the form to publish your first frame.'
                              : 'Clear your search or category filter.'}
                          </p>
                        </div>
                      ) : (
                        filteredPhotos.map((photo) => {
                          const catName =
                            categoryNameById.get(photo.categoryId) || 'Uncategorized';
                          return (
                            <div
                              key={photo.id}
                              className="flex flex-col gap-3.5 rounded-2xl border border-[#111318]/10 bg-white/90 p-3.5 sm:flex-row sm:items-center"
                            >
                              <img
                                src={photo.imageUrl}
                                alt={photo.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="h-44 w-full sm:h-24 sm:w-32 shrink-0 rounded-xl object-cover bg-[#DCEAF1]"
                              />

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold text-[#0c2d48]">
                                  <span>{catName}</span>
                                  {photo.capturedDate && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#475569]">
                                        <Calendar className="h-3 w-3" aria-hidden="true" />
                                        {photo.capturedDate}
                                      </span>
                                    </>
                                  )}
                                </div>
                                <h3 className="mt-0.5 truncate font-[family-name:var(--font-heading)] text-[16px] font-bold text-[#111318]">
                                  {photo.title}
                                </h3>
                                {photo.description && (
                                  <p className="mt-1 text-[13px] text-[#475569] line-clamp-2">
                                    {photo.description}
                                  </p>
                                )}
                              </div>

                              <div className="flex items-center gap-2 sm:flex-col sm:items-stretch shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleStartEditPhoto(photo)}
                                  className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[13px] font-semibold text-[#111318] hover:bg-[#EDF4F7] cursor-pointer"
                                >
                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPhotoToDelete(photo)}
                                  className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#DC2626]/20 bg-[#FEF2F2] px-3.5 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Category Management (Full CRUD + Safe Deletion) */
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                  {/* Create New Category */}
                  <div className="lg:col-span-5 glass-card-sheen rounded-[24px] border border-white/35 bg-white/85 backdrop-blur-md p-5 sm:p-7 shadow-[0_14px_36px_-22px_rgba(12,45,72,0.22)]">
                    <div className="flex items-center gap-2 text-[#0c2d48]">
                      <FolderPlus className="h-5 w-5" aria-hidden="true" />
                      <h2 className="font-[family-name:var(--font-heading)] text-[20px] sm:text-[22px] font-extrabold text-[#111318]">
                        Add New Category
                      </h2>
                    </div>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#475569]">
                      Categories created here synchronize automatically with your public /photography filter bar.
                    </p>

                    <form onSubmit={handleAddCategory} className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="new-category-name"
                          className="block text-[13px] font-bold text-[#111318]"
                        >
                          Category Name <span className="text-[#DC2626]">*</span>
                        </label>
                        <input
                          id="new-category-name"
                          type="text"
                          required
                          maxLength={PHOTO_LIMITS.categoryNameMax}
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="e.g., Monochrome"
                          className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[14.5px] text-[#111318] placeholder:text-[#94A3B8] focus:border-[#0c2d48] focus:outline-none"
                        />
                        {newCategoryName.trim() && (
                          <p className="mt-1.5 font-mono text-[12px] text-[#475569]">
                            Slug: {slugifyCategoryName(newCategoryName)}
                          </p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={addingCategory || !newCategoryName.trim()}
                        className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#111318] px-6 text-[14px] font-semibold text-white hover:bg-[#1f242d] disabled:opacity-55 cursor-pointer"
                      >
                        {addingCategory && (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        )}
                        <span>{addingCategory ? 'Creating...' : 'Create Category'}</span>
                      </button>
                    </form>
                  </div>

                  {/* List & Edit / Safely Delete Categories */}
                  <div className="lg:col-span-7 glass-card-sheen rounded-[24px] border border-white/35 bg-white/80 backdrop-blur-md p-5 sm:p-7 shadow-[0_14px_36px_-22px_rgba(12,45,72,0.22)]">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-[family-name:var(--font-heading)] text-[20px] sm:text-[22px] font-extrabold text-[#111318]">
                        Manage Categories
                      </h2>
                      <span className="font-mono text-[12px] font-semibold text-[#0c2d48] tabular-nums">
                        {categories.length} total
                      </span>
                    </div>

                    <div className="mt-5 divide-y divide-[#111318]/10">
                      {categories.map((cat) => {
                        const photoCount = countByCategoryId.get(cat.id) ?? 0;
                        const isEditing = editingCatId === cat.id;

                        return (
                          <div
                            key={cat.id}
                            className="flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                          >
                            {isEditing ? (
                              <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
                                <input
                                  type="text"
                                  maxLength={PHOTO_LIMITS.categoryNameMax}
                                  value={editingCatName}
                                  onChange={(e) => setEditingCatName(e.target.value)}
                                  aria-label={`Rename category ${cat.name}`}
                                  className="min-h-[42px] flex-1 rounded-xl border border-[#0c2d48] bg-white px-3 text-[14.5px] font-medium text-[#111318] focus:outline-none"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={savingCategoryEdit || !editingCatName.trim()}
                                    onClick={() => handleSaveCategoryEdit(cat.id)}
                                    className="min-h-[42px] rounded-xl bg-[#111318] px-4 text-[13px] font-semibold text-white hover:bg-[#1f242d] disabled:opacity-55 cursor-pointer"
                                  >
                                    {savingCategoryEdit ? 'Saving...' : 'Save'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCatId(null);
                                      setEditingCatName('');
                                    }}
                                    className="min-h-[42px] rounded-xl border border-[#111318]/15 bg-white px-4 text-[13px] font-semibold text-[#111318] hover:bg-[#EDF4F7] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <div>
                                  <p className="font-[family-name:var(--font-heading)] text-[16.5px] font-bold text-[#111318]">
                                    {cat.name}
                                  </p>
                                  <p className="mt-0.5 font-mono text-[12px] text-[#475569] tabular-nums">
                                    /{cat.slug} · {photoCount}{' '}
                                    {photoCount === 1 ? 'photograph' : 'photographs'}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCatId(cat.id);
                                      setEditingCatName(cat.name);
                                    }}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#111318]/15 bg-white px-3.5 text-[13px] font-semibold text-[#111318] hover:bg-[#EDF4F7] cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Rename</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => openDeleteCategoryModal(cat)}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DC2626]/20 bg-[#FEF2F2] px-3.5 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Delete Photograph Confirmation Modal */}
      {photoToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm photograph deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08131d]/65 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-[24px] border border-white/35 bg-white p-6 shadow-2xl">
            <h3 className="font-[family-name:var(--font-heading)] text-[20px] font-extrabold text-[#111318]">
              Delete Photograph?
            </h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#475569]">
              Are you sure you want to remove{' '}
              <strong className="text-[#111318]">&ldquo;{photoToDelete.title}&rdquo;</strong> from
              your Photography page? This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deletingPhoto}
                onClick={() => setPhotoToDelete(null)}
                className="min-h-[44px] rounded-full border border-[#111318]/15 bg-white px-5 text-[14px] font-semibold text-[#111318] hover:bg-[#EDF4F7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingPhoto}
                onClick={handleConfirmDeletePhoto}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#DC2626] px-5 text-[14px] font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60 cursor-pointer"
              >
                {deletingPhoto && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{deletingPhoto ? 'Deleting...' : 'Delete Photograph'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Safe Category Deletion Modal */}
      {categoryToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Safe category deletion"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08131d]/65 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-lg rounded-[24px] border border-white/35 bg-white p-6 shadow-2xl">
            <h3 className="font-[family-name:var(--font-heading)] text-[20px] font-extrabold text-[#111318]">
              Delete Category &ldquo;{categoryToDelete.name}&rdquo;?
            </h3>

            {(() => {
              const associatedCount = countByCategoryId.get(categoryToDelete.id) ?? 0;
              const otherCategories = categories.filter((c) => c.id !== categoryToDelete.id);

              if (associatedCount === 0) {
                return (
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#475569]">
                    This category currently has 0 photographs. Deleting it will remove it from your public filter bar cleanly.
                  </p>
                );
              }

              return (
                <div className="mt-3 space-y-4">
                  <div className="rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-3.5 text-[13.5px] font-medium text-[#92400E]">
                    This category contains{' '}
                    <strong className="tabular-nums">{associatedCount}</strong>{' '}
                    {associatedCount === 1 ? 'photograph' : 'photographs'}. Choose how to handle{' '}
                    {associatedCount === 1 ? 'it' : 'them'} safely before deleting:
                  </div>

                  {otherCategories.length > 0 && (
                    <label className="block rounded-xl border border-[#111318]/15 p-3.5 cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="cat-delete-mode"
                          checked={deleteCatMode === 'reassign'}
                          onChange={() => setDeleteCatMode('reassign')}
                        />
                        <span className="text-[14px] font-bold text-[#111318]">
                          Reassign photographs to another category (Recommended)
                        </span>
                      </div>

                      {deleteCatMode === 'reassign' && (
                        <select
                          value={reassignTargetId}
                          onChange={(e) => setReassignTargetId(e.target.value)}
                          className="mt-3 w-full min-h-[42px] rounded-xl border border-[#111318]/15 bg-white px-3 text-[14px] font-medium text-[#111318]"
                        >
                          {otherCategories.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </label>
                  )}

                  <label className="block rounded-xl border border-[#DC2626]/25 bg-[#FEF2F2]/60 p-3.5 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="cat-delete-mode"
                        checked={deleteCatMode === 'delete-photos'}
                        onChange={() => setDeleteCatMode('delete-photos')}
                      />
                      <span className="text-[14px] font-bold text-[#991B1B]">
                        Permanently delete category and all {associatedCount} photograph(s)
                      </span>
                    </div>

                    {deleteCatMode === 'delete-photos' && (
                      <label className="mt-3 flex items-start gap-2 text-[13px] font-medium text-[#991B1B] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={confirmCascadeDelete}
                          onChange={(e) => setConfirmCascadeDelete(e.target.checked)}
                          className="mt-0.5"
                        />
                        <span>
                          I confirm that all {associatedCount} photograph(s) in &ldquo;
                          {categoryToDelete.name}&rdquo; will be permanently deleted.
                        </span>
                      </label>
                    )}
                  </label>
                </div>
              );
            })()}

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deletingCategory}
                onClick={() => setCategoryToDelete(null)}
                className="min-h-[44px] rounded-full border border-[#111318]/15 bg-white px-5 text-[14px] font-semibold text-[#111318] hover:bg-[#EDF4F7] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deletingCategory ||
                  ((countByCategoryId.get(categoryToDelete.id) ?? 0) > 0 &&
                    deleteCatMode === 'delete-photos' &&
                    !confirmCascadeDelete)
                }
                onClick={handleConfirmDeleteCategory}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#DC2626] px-5 text-[14px] font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-50 cursor-pointer"
              >
                {deletingCategory && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>{deletingCategory ? 'Processing...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
