import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type {
  CardShape,
  LookbookEntry,
  SalonLead,
  ServiceCategory,
  TransformationAnalysis,
} from '../types';
import { mapServiceToFilter } from '../types';

export const TRANSFORMATIONS_BUCKET = 'transformations';
export const LOOKBOOK_TABLE = 'lookbook';
export const LEADS_TABLE = 'salon_leads';

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const SHAPES: CardShape[] = ['arch', 'capsule', 'scallop'];

function readEnvValue(key: string): string | undefined {
  const viteEnv = import.meta.env as Record<string, string | undefined>;
  if (viteEnv && typeof viteEnv[key] === 'string' && viteEnv[key]?.trim()) {
    return viteEnv[key]!.trim();
  }
  return undefined;
}

function readNextPublicUrlFallback(): string | undefined {
  if (typeof process !== 'undefined' && process?.env) {
    const val = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return undefined;
}

function isSafeHttpUrl(raw: string | null | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeSupabaseUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

const rawSupabaseUrl =
  readEnvValue('VITE_SUPABASE_URL') ?? readNextPublicUrlFallback() ?? '';
const cleanSupabaseUrl = sanitizeSupabaseUrl(rawSupabaseUrl);
const supabasePublicKey = (
  readEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY') ??
  readEnvValue('VITE_SUPABASE_ANON_KEY') ??
  ''
).trim();

export const isSupabaseConfigured: boolean =
  cleanSupabaseUrl.length > 0 && supabasePublicKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(cleanSupabaseUrl, supabasePublicKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface SupabaseLookbookRow {
  id: string | number;
  salon_name: string | null;
  city: string | null;
  service: string | null;
  before_url: string | null;
  after_url: string | null;
  caption: string | null;
  stylist_name?: string | null;
  branch_name?: string | null;
  created_at?: string | null;
}

export interface SupabaseLeadRow {
  id: string | number;
  name?: string | null;
  client_name?: string | null;
  whatsapp?: string | null;
  whatsapp_number?: string | null;
  quiz_type?: string | null;
  goals?: string[] | string | null;
  recommended_package?: string | null;
  budget_range?: string | null;
  event_timeline?: string | null;
  branch_name?: string | null;
  created_at?: string | null;
}

function normalizeServiceCategory(rawService: string | null): ServiceCategory {
  const val = (rawService || '').toLowerCase();
  if (val.includes('bridal') || val.includes('makeup') || val.includes('glam')) {
    return 'Bridal & Party Makeup';
  }
  if (val.includes('keratin') || val.includes('smooth') || val.includes('botox')) {
    return 'Keratin & Smoothing';
  }
  if (val.includes('nail') || val.includes('skin') || val.includes('facial')) {
    return 'Nail Art & Skin';
  }
  return 'Hair Color & Balayage';
}

function deriveTitleFromRow(
  caption: string | null,
  service: ServiceCategory
): string {
  const cleaned = (caption || '').trim();
  if (!cleaned) return `${service} Transformation`;
  const firstLine = cleaned.split(/\r?\n/)[0]?.trim() || cleaned;
  const trimmed = firstLine.replace(/[#*]+/g, '').trim();
  if (!trimmed) return `${service} Transformation`;
  return trimmed.length > 52 ? `${trimmed.slice(0, 49).trim()}…` : trimmed;
}

function shapeFromId(id: string, index: number): CardShape {
  let hash = index;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i)) % SHAPES.length;
  }
  return SHAPES[Math.abs(hash) % SHAPES.length];
}

function mapRowToLookbookEntry(
  row: SupabaseLookbookRow,
  index: number
): LookbookEntry | null {
  if (!isSafeHttpUrl(row.before_url) || !isSafeHttpUrl(row.after_url)) {
    return null;
  }

  const id = String(row.id);
  const serviceCategory = normalizeServiceCategory(row.service);
  const salonName = (row.salon_name || 'Partner Salon').trim();
  const city = (row.city || 'Studio Showcase').trim();
  const caption = (row.caption || '').trim();
  const title = deriveTitleFromRow(caption, serviceCategory);

  const analysis: TransformationAnalysis = {
    lookbookTitle: title,
    technique: row.service?.trim() || serviceCategory,
    colorTones: [],
    visibleImprovements: [],
    maintenanceTip: '',
    estimatedDuration: '',
    instagramHook: caption.split(/\r?\n/)[0]?.trim() || title,
    instagramCaption:
      caption || `${salonName} · ${serviceCategory} transformation in ${city}.`,
    hashtags: [],
    whatsappPromo: '',
    trendingAudioHook: '',
    reelScript: [],
    googleReviewReply: '',
  };

  return {
    id,
    salonName,
    instagramHandle: '',
    city,
    brandTone: 'Luxury & Editorial',
    serviceCategory,
    filterGroup: mapServiceToFilter(serviceCategory),
    title,
    beforeImage: row.before_url,
    afterImage: row.after_url,
    shape: shapeFromId(id, index),
    analysis,
    stylistName: (row.stylist_name || 'Senior Stylist').trim(),
    branchName: (row.branch_name || 'Sarabha Nagar Flagship').trim(),
    createdAt: (row.created_at || new Date().toISOString()).slice(0, 10),
    isUserSaved: true,
    isSupabase: true,
  };
}

function mapLeadRow(row: SupabaseLeadRow): SalonLead {
  const goalsArr = Array.isArray(row.goals)
    ? row.goals.map(String)
    : typeof row.goals === 'string' && row.goals.trim()
    ? row.goals.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return {
    id: String(row.id),
    name: (row.name || row.client_name || 'Studio Lead').trim(),
    whatsappNumber: (row.whatsapp_number || row.whatsapp || '').trim(),
    quizType: row.quiz_type === 'bridal' ? 'bridal' : 'hair',
    goals: goalsArr,
    recommendedPackage: (row.recommended_package || 'Signature Consultation').trim(),
    budgetRange: (row.budget_range || 'Custom').trim(),
    eventTimeline: (row.event_timeline || 'Upcoming').trim(),
    branchName: (row.branch_name || 'Sarabha Nagar Flagship').trim(),
    createdAt: (row.created_at || new Date().toISOString()).slice(0, 10),
    isSupabase: true,
  };
}

async function imageSourceToBlob(src: string): Promise<{ blob: Blob; ext: string }> {
  if (src.startsWith('data:')) {
    const commaIdx = src.indexOf(',');
    if (commaIdx === -1) throw new Error('Invalid image data.');
    const header = src.slice(5, commaIdx);
    const mime = header.split(';')[0]?.toLowerCase() || 'image/jpeg';
    const ext = ALLOWED_IMAGE_TYPES[mime];
    if (!ext) throw new Error('Only JPG, PNG, and WebP images can be uploaded.');
    const base64 = src.slice(commaIdx + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), ext };
  }

  const res = await fetch(src);
  if (!res.ok) throw new Error('Unable to read image file for upload.');
  const rawBlob = await res.blob();
  const mime = (rawBlob.type || 'image/jpeg').toLowerCase();
  const ext = ALLOWED_IMAGE_TYPES[mime] || 'jpg';
  const safeMime = ALLOWED_IMAGE_TYPES[mime] ? mime : 'image/jpeg';
  const blob =
    rawBlob.type === safeMime ? rawBlob : new Blob([rawBlob], { type: safeMime });
  return { blob, ext };
}

function makeUniquePath(label: 'before' | 'after', ext: string): string {
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${Date.now()}-${uniqueId}-${label}.${ext}`;
}

export async function uploadTransformationImage(
  src: string,
  label: 'before' | 'after'
): Promise<string> {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY).'
    );
  }

  const { blob, ext } = await imageSourceToBlob(src);
  const filePath = makeUniquePath(label, ext);

  const { error: uploadError } = await supabase.storage
    .from(TRANSFORMATIONS_BUCKET)
    .upload(filePath, blob, {
      contentType: blob.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Failed to upload ${label} image to storage: ${uploadError.message}`
    );
  }

  const { data } = supabase.storage
    .from(TRANSFORMATIONS_BUCKET)
    .getPublicUrl(filePath);

  if (!data?.publicUrl || !isSafeHttpUrl(data.publicUrl)) {
    throw new Error(`Could not obtain public URL for ${label} image.`);
  }

  return data.publicUrl;
}

export async function saveTransformationToSupabase(params: {
  salonName: string;
  city: string;
  service: ServiceCategory;
  beforeImage: string;
  afterImage: string;
  caption: string;
  stylistName?: string;
  branchName?: string;
  title?: string;
  instagramHandle?: string;
  promoSticker?: string;
  analysis?: TransformationAnalysis;
  brandTone?: LookbookEntry['brandTone'];
  shape?: CardShape;
}): Promise<LookbookEntry> {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY).'
    );
  }

  const [beforeUrl, afterUrl] = await Promise.all([
    uploadTransformationImage(params.beforeImage, 'before'),
    uploadTransformationImage(params.afterImage, 'after'),
  ]);

  const basePayload = {
    salon_name: params.salonName.trim(),
    city: params.city.trim(),
    service: params.service.trim(),
    before_url: beforeUrl,
    after_url: afterUrl,
    caption: params.caption.trim(),
  };

  const extendedPayload = {
    ...basePayload,
    stylist_name: (params.stylistName || 'Senior Stylist').trim(),
    branch_name: (params.branchName || 'Sarabha Nagar Flagship').trim(),
  };

  let { data, error } = await supabase
    .from(LOOKBOOK_TABLE)
    .insert(extendedPayload)
    .select('*')
    .single();

  // Graceful fallback if the user's lookbook table hasn't added stylist_name/branch_name columns yet
  if (
    error &&
    (error.message.toLowerCase().includes('stylist_name') ||
      error.message.toLowerCase().includes('branch_name'))
  ) {
    const retry = await supabase
      .from(LOOKBOOK_TABLE)
      .insert(basePayload)
      .select('*')
      .single();
    data = retry.data;
    error = retry.error;
  }

  if (error) {
    throw new Error(`Failed to save transformation to lookbook: ${error.message}`);
  }

  const inserted = data as SupabaseLookbookRow;
  const savedId = String(inserted.id);
  const savedShape = params.shape ?? shapeFromId(savedId, 0);

  return {
    id: savedId,
    salonName: inserted.salon_name || params.salonName,
    instagramHandle: params.instagramHandle || '',
    promoSticker: params.promoSticker || undefined,
    city: inserted.city || params.city,
    brandTone: params.brandTone || 'Luxury & Editorial',
    serviceCategory: params.service,
    filterGroup: mapServiceToFilter(params.service),
    title:
      params.title ||
      params.analysis?.lookbookTitle ||
      deriveTitleFromRow(inserted.caption, params.service),
    beforeImage: inserted.before_url || beforeUrl,
    afterImage: inserted.after_url || afterUrl,
    shape: savedShape,
    stylistName:
      inserted.stylist_name || params.stylistName || 'Senior Stylist',
    branchName:
      inserted.branch_name || params.branchName || 'Sarabha Nagar Flagship',
    analysis: params.analysis ?? {
      lookbookTitle: deriveTitleFromRow(inserted.caption, params.service),
      technique: params.service,
      colorTones: [],
      visibleImprovements: [],
      maintenanceTip: '',
      estimatedDuration: '',
      instagramHook: params.caption.split(/\r?\n/)[0] || '',
      instagramCaption: params.caption,
      hashtags: [],
      whatsappPromo: '',
      trendingAudioHook: '',
      reelScript: [],
      googleReviewReply: '',
    },
    createdAt: (inserted.created_at || new Date().toISOString()).slice(0, 10),
    isUserSaved: true,
    isSupabase: true,
  };
}

export async function fetchLookbookEntries(): Promise<LookbookEntry[]> {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from(LOOKBOOK_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (error.message.toLowerCase().includes('created_at')) {
      const retry = await supabase.from(LOOKBOOK_TABLE).select('*');
      if (retry.error || !Array.isArray(retry.data)) {
        throw new Error(
          retry.error?.message || 'Unable to load saved lookbook entries.'
        );
      }
      return (retry.data as SupabaseLookbookRow[])
        .map((row, idx) => mapRowToLookbookEntry(row, idx))
        .filter((item): item is LookbookEntry => item !== null);
    }
    throw new Error(error.message || 'Unable to load saved lookbook entries.');
  }

  if (!Array.isArray(data)) return [];
  return (data as SupabaseLookbookRow[])
    .map((row, idx) => mapRowToLookbookEntry(row, idx))
    .filter((item): item is LookbookEntry => item !== null);
}

export async function deleteLookbookEntryFromSupabase(id: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from(LOOKBOOK_TABLE).delete().eq('id', id);
  if (error) throw new Error(`Failed to remove entry: ${error.message}`);
}

export async function fetchSalonLeads(): Promise<SalonLead[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from(LEADS_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    if (error.message.toLowerCase().includes('created_at')) {
      const retry = await supabase.from(LEADS_TABLE).select('*');
      if (retry.error || !Array.isArray(retry.data)) return [];
      return (retry.data as SupabaseLeadRow[]).map(mapLeadRow);
    }
    return [];
  }
  return Array.isArray(data) ? (data as SupabaseLeadRow[]).map(mapLeadRow) : [];
}

export async function saveSalonLeadToSupabase(lead: Omit<SalonLead, 'id' | 'createdAt' | 'isSupabase'>): Promise<{
  saved: SalonLead;
  syncedToSupabase: boolean;
}> {
  const localLead: SalonLead = {
    ...lead,
    id: `lead-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
    isSupabase: false,
  };

  if (!supabase) {
    return { saved: localLead, syncedToSupabase: false };
  }

  const payload = {
    name: lead.name.trim(),
    whatsapp_number: lead.whatsappNumber.trim(),
    quiz_type: lead.quizType,
    goals: lead.goals.join(', '),
    recommended_package: lead.recommendedPackage,
    budget_range: lead.budgetRange,
    event_timeline: lead.eventTimeline,
    branch_name: lead.branchName,
  };

  const { data, error } = await supabase
    .from(LEADS_TABLE)
    .insert(payload)
    .select('*')
    .single();

  if (error || !data) {
    return { saved: localLead, syncedToSupabase: false };
  }

  return {
    saved: mapLeadRow(data as SupabaseLeadRow),
    syncedToSupabase: true,
  };
}

/* ==========================================================================
   Supabase Auth Helpers ("The Salon Member Pass")
   ========================================================================== */

export interface SalonAuthUser {
  id: string;
  email: string;
  fullName: string;
  salonName: string;
  firstName: string;
  initials: string;
  isGuest: boolean;
}

export const GUEST_AUTH_USER: SalonAuthUser = {
  id: 'guest-preview',
  email: 'Guest Preview Session',
  fullName: 'Guest Stylist',
  salonName: 'Maison Kaur Hair Studio',
  firstName: 'Stylist',
  initials: 'GS',
  isGuest: true,
};

function computeInitials(fullName: string, email: string): string {
  const clean = fullName.trim();
  if (clean) {
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }
  const handle = email.split('@')[0] || 'GS';
  return handle.slice(0, 2).toUpperCase();
}

function computeFirstName(fullName: string, email: string): string {
  const clean = fullName.trim();
  if (clean) {
    const first = clean.split(/\s+/)[0]?.trim();
    if (first) return first.slice(0, 32);
  }
  const fallback = email.split('@')[0]?.replace(/[._-]+/g, ' ').trim().split(' ')[0];
  if (fallback) {
    return fallback.charAt(0).toUpperCase() + fallback.slice(1, 24);
  }
  return 'Stylist';
}

export function mapSupabaseUser(user: User | null): SalonAuthUser | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const email = typeof user.email === 'string' ? user.email.trim() : '';
  const rawFullName =
    typeof meta.full_name === 'string' ? meta.full_name.trim().slice(0, 80) : '';
  const rawSalonName =
    typeof meta.salon_name === 'string' ? meta.salon_name.trim().slice(0, 80) : '';
  const fullName = rawFullName || computeFirstName(rawFullName, email);

  return {
    id: user.id,
    email,
    fullName,
    salonName: rawSalonName || 'Maison Kaur Hair Studio',
    firstName: computeFirstName(rawFullName, email),
    initials: computeInitials(rawFullName, email),
    isGuest: false,
  };
}

export async function signUpSalonMember(params: {
  fullName: string;
  salonName: string;
  email: string;
  password: string;
}): Promise<{
  user: SalonAuthUser | null;
  needsEmailConfirmation: boolean;
  error: string | null;
}> {
  if (!supabase) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error:
        'Supabase Auth is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to create a live member account, or tap "Explore Guest Preview" below.',
    };
  }

  const fullName = params.fullName.trim().slice(0, 80);
  const salonName = params.salonName.trim().slice(0, 80);
  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!fullName || !salonName) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error: 'Please enter both your full name and salon name.',
    };
  }
  if (!email || !email.includes('@')) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error: 'Please enter a valid email address.',
    };
  }
  if (password.length < 6) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error: 'Password must be at least 6 characters long.',
    };
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          salon_name: salonName,
        },
      },
    });

    if (error) {
      return { user: null, needsEmailConfirmation: false, error: error.message };
    }

    const mapped = mapSupabaseUser(data.user);
    const needsEmailConfirmation = Boolean(data.user && !data.session);
    return {
      user: mapped,
      needsEmailConfirmation,
      error: null,
    };
  } catch (err) {
    return {
      user: null,
      needsEmailConfirmation: false,
      error: err instanceof Error ? err.message : 'Unable to create your salon pass right now.',
    };
  }
}

export async function signInSalonMember(params: {
  email: string;
  password: string;
}): Promise<{ user: SalonAuthUser | null; error: string | null }> {
  if (!supabase) {
    return {
      user: null,
      error:
        'Supabase Auth is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to sign in, or tap "Explore Guest Preview" below.',
    };
  }

  const email = params.email.trim().toLowerCase();
  const password = params.password;

  if (!email || !email.includes('@')) {
    return { user: null, error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { user: null, error: 'Please enter your password.' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { user: null, error: error.message };
    }
    return { user: mapSupabaseUser(data.user), error: null };
  } catch (err) {
    return {
      user: null,
      error: err instanceof Error ? err.message : 'Unable to sign in right now.',
    };
  }
}

export async function signOutSalonMember(): Promise<void> {
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch {
    // Allow local state reset even if network request fails
  }
}

