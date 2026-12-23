import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  CardShape,
  LookbookEntry,
  ServiceCategory,
  TransformationAnalysis,
} from '../types';
import { mapServiceToFilter } from '../types';

export const TRANSFORMATIONS_BUCKET = 'transformations';
export const LOOKBOOK_TABLE = 'lookbook';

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

const supabaseUrl =
  readEnvValue('VITE_SUPABASE_URL') ?? readNextPublicUrlFallback() ?? '';
const supabasePublicKey =
  readEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY') ??
  readEnvValue('VITE_SUPABASE_ANON_KEY') ??
  '';

export const isSupabaseConfigured: boolean =
  isSafeHttpUrl(supabaseUrl) && supabasePublicKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublicKey)
  : null;

export interface SupabaseLookbookRow {
  id: string | number;
  salon_name: string | null;
  city: string | null;
  service: string | null;
  before_url: string | null;
  after_url: string | null;
  caption: string | null;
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
    createdAt: (row.created_at || new Date().toISOString()).slice(0, 10),
    isUserSaved: true,
    isSupabase: true,
  };
}

async function imageSourceToBlob(src: string): Promise<{ blob: Blob; ext: string }> {
  if (src.startsWith('data:')) {
    const commaIdx = src.indexOf(',');
    if (commaIdx === -1) {
      throw new Error('Invalid image data.');
    }
    const header = src.slice(5, commaIdx);
    const mime = header.split(';')[0]?.toLowerCase() || 'image/jpeg';
    const ext = ALLOWED_IMAGE_TYPES[mime];
    if (!ext) {
      throw new Error('Only JPG, PNG, and WebP images can be uploaded.');
    }
    const base64 = src.slice(commaIdx + 1);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), ext };
  }

  // Fallback for sample/local assets loaded by URL
  const res = await fetch(src);
  if (!res.ok) {
    throw new Error('Unable to read image file for upload.');
  }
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

  const rowPayload = {
    salon_name: params.salonName.trim(),
    city: params.city.trim(),
    service: params.service.trim(),
    before_url: beforeUrl,
    after_url: afterUrl,
    caption: params.caption.trim(),
  };

  const { data, error } = await supabase
    .from(LOOKBOOK_TABLE)
    .insert(rowPayload)
    .select('id, salon_name, city, service, before_url, after_url, caption')
    .single();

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
    .select('id, salon_name, city, service, before_url, after_url, caption, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    // Fallback in case the user's lookbook table omits created_at
    if (error.message.toLowerCase().includes('created_at')) {
      const retry = await supabase
        .from(LOOKBOOK_TABLE)
        .select('id, salon_name, city, service, before_url, after_url, caption');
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
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.from(LOOKBOOK_TABLE).delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to remove entry: ${error.message}`);
  }
}
