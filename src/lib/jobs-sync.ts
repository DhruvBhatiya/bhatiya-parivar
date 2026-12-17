import { createAdminClient } from '@/lib/supabase/admin';
import { isSupabaseConfigured } from '@/lib/family-auth';
import {
  generateUniqueJobSlug,
  getJobSyncSettings,
  markExpiredJobs,
  sanitizeOptionalDate,
  sanitizeOptionalUrl,
} from '@/lib/jobs-db';
import { JobStatus } from '@/types/jobs';

export interface SourceSyncSummary {
  sourceName: string;
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED' | 'SKIPPED';
  totalFetched: number;
  totalImported: number;
  totalUpdated: number;
  totalDuplicates: number;
  errorMessage: string | null;
}

export interface FullSyncSummary {
  triggeredBy: string;
  syncedAt: string;
  expiredMarked: number;
  sources: SourceSyncSummary[];
}

const BOT_USER_AGENT = 'BhatiyaParivarJobsSync/1.0 (+https://bhatiyaparivar.com)';

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripHtmlToText(html: string): string {
  return decodeXmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractTagValue(block: string, tagName: string): string {
  const escaped = tagName.replace(':', '\\:');
  const match = block.match(new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)<\\/${escaped}>`, 'i'));
  return match ? decodeXmlEntities(match[1]).trim() : '';
}

async function fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': BOT_USER_AGENT,
        Accept: 'application/rss+xml, application/xml, text/xml, text/html;q=0.9',
      },
      signal: controller.signal,
      cache: 'no-store',
    });
  } finally {
    clearTimeout(timer);
  }
}

async function isPathAllowedByRobots(targetUrl: string): Promise<boolean> {
  try {
    const parsed = new URL(targetUrl);
    const robotsUrl = `${parsed.origin}/robots.txt`;
    const res = await fetchWithTimeout(robotsUrl, 6000);
    if (!res.ok) return true;
    const text = await res.text();
    const lines = text.split(/\r?\n/);
    let inWildcardAgent = false;
    const disallowed: string[] = [];

    for (const rawLine of lines) {
      const line = rawLine.split('#')[0].trim();
      if (!line) continue;
      if (/^User-agent:\s*\*/i.test(line)) {
        inWildcardAgent = true;
        continue;
      }
      if (/^User-agent:/i.test(line)) {
        inWildcardAgent = false;
        continue;
      }
      if (inWildcardAgent && /^Disallow:\s*/i.test(line)) {
        const path = line.replace(/^Disallow:\s*/i, '').trim();
        if (path) disallowed.push(path);
      }
    }

    const targetPath = parsed.pathname + parsed.search;
    return !disallowed.some((rule) => rule !== '/' && targetPath.startsWith(rule));
  } catch {
    return true;
  }
}

function extractOjasUrlFromHtml(html: string): string | null {
  const match = html.match(/https?:\/\/(?:www\.)?ojas\.gujarat\.gov\.in[^\s"'<>)]*/i);
  return match ? sanitizeOptionalUrl(match[0]) : null;
}

function extractVacanciesFromText(text: string): number | null {
  const match = text.match(/(?:total\s+)?(?:vacancies|posts|seats|bharti)\s*[:\-–]?\s*(\d{1,6})/i);
  if (!match) return null;
  const num = Number(match[1]);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function extractQualificationFromText(text: string): string | null {
  const match = text.match(/(?:qualification|education|educational qualification)\s*[:\-–]\s*([^\n]{3,120})/i);
  return match ? match[1].trim() : null;
}

function extractDeadlineFromText(text: string): string | null {
  const match = text.match(
    /(?:last\s+date(?:\s+to\s+apply)?|application\s+deadline|closing\s+date)\s*[:\-–]?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}-\d{2}-\d{2})/i
  );
  if (!match) return null;
  const raw = match[1].trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return sanitizeOptionalDate(raw);
  const dmy = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (!dmy) return null;
  const day = dmy[1].padStart(2, '0');
  const month = dmy[2].padStart(2, '0');
  const year = dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3];
  return sanitizeOptionalDate(`${year}-${month}-${day}`);
}

function looksLikeJobNotification(title: string, categories: string[]): boolean {
  const combined = `${title} ${categories.join(' ')}`.toLowerCase();
  // Exclude pure exam results / answer keys / call letters unless they are recruitment notices
  const excludeKeywords = ['result declared', 'answer key', 'call letter', 'admit card', 'merit list'];
  if (excludeKeywords.some((kw) => combined.includes(kw))) {
    return false;
  }
  const jobKeywords = [
    'recruitment',
    'bharti',
    'vacancy',
    'vacancies',
    'ojas',
    'gsssb',
    'gpsc',
    'police',
    'clerk',
    'engineer',
    'apprentice',
    'notification',
    'jobs',
    'apply',
    'post',
    'assistant',
    'officer',
    'teacher',
  ];
  return jobKeywords.some((kw) => combined.includes(kw));
}

async function upsertImportedJob(params: {
  title: string;
  description: string;
  departmentName: string | null;
  qualification: string | null;
  vacancies: number | null;
  applicationUrl: string | null;
  notificationUrl: string | null;
  applicationDeadline: string | null;
  sourceName: string;
  sourceUrl: string;
  sourceJobId: string;
  postedAt: string;
  defaultStatus: JobStatus;
}): Promise<'imported' | 'updated' | 'duplicate'> {
  const supabase = createAdminClient();

  const { data: existingByUrl } = await supabase
    .from('jobs')
    .select('id, title, description, application_deadline, admin_edited')
    .eq('source_url', params.sourceUrl)
    .maybeSingle();

  const existing = existingByUrl;

  if (existing) {
    if (existing.admin_edited) {
      return 'duplicate';
    }
    const changed =
      existing.title !== params.title ||
      existing.description !== params.description ||
      existing.application_deadline !== params.applicationDeadline;

    if (changed) {
      await supabase
        .from('jobs')
        .update({
          title: params.title,
          description: params.description,
          department_name: params.departmentName,
          qualification: params.qualification,
          vacancies: params.vacancies,
          application_url: params.applicationUrl,
          notification_url: params.notificationUrl,
          application_deadline: params.applicationDeadline,
        })
        .eq('id', existing.id);
      return 'updated';
    }
    return 'duplicate';
  }

  const slug = await generateUniqueJobSlug(params.title);
  const { error } = await supabase.from('jobs').insert({
    title: params.title,
    slug,
    category: 'government',
    department_name: params.departmentName,
    company_name: null,
    description: params.description,
    qualification: params.qualification,
    location: 'Gujarat',
    employment_type: 'Full-time',
    vacancies: params.vacancies,
    application_url: params.applicationUrl,
    notification_url: params.notificationUrl,
    application_deadline: params.applicationDeadline,
    source_name: params.sourceName,
    source_url: params.sourceUrl,
    source_job_id: params.sourceJobId,
    status: params.defaultStatus,
    admin_edited: false,
    posted_at: params.postedAt,
    created_by: 'SYNC_BOT',
  });

  if (error) {
    // Unique constraint conflict means duplicate
    if (error.code === '23505') return 'duplicate';
    throw new Error(error.message);
  }
  return 'imported';
}

async function syncMaruGujarat(
  feedUrl: string,
  defaultStatus: JobStatus
): Promise<SourceSyncSummary> {
  const summary: SourceSyncSummary = {
    sourceName: 'Maru Gujarat',
    status: 'SUCCESS',
    totalFetched: 0,
    totalImported: 0,
    totalUpdated: 0,
    totalDuplicates: 0,
    errorMessage: null,
  };

  try {
    const allowed = await isPathAllowedByRobots(feedUrl);
    if (!allowed) {
      return {
        ...summary,
        status: 'SKIPPED',
        errorMessage: 'Blocked by Maru Gujarat robots.txt policy.',
      };
    }

    const res = await fetchWithTimeout(feedUrl, 12000);
    if (!res.ok) {
      return {
        ...summary,
        status: 'FAILED',
        errorMessage: `Maru Gujarat RSS feed returned HTTP ${res.status}.`,
      };
    }

    const xml = await res.text();
    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
    summary.totalFetched = itemMatches.length;

    if (itemMatches.length === 0) {
      return {
        ...summary,
        status: 'PARTIAL',
        errorMessage: 'No RSS items found in Maru Gujarat feed.',
      };
    }

    for (const itemXml of itemMatches) {
      const title = extractTagValue(itemXml, 'title');
      const link = sanitizeOptionalUrl(extractTagValue(itemXml, 'link'));
      const guid = extractTagValue(itemXml, 'guid') || link || '';
      const pubDateRaw = extractTagValue(itemXml, 'pubDate');
      const contentHtml =
        extractTagValue(itemXml, 'content:encoded') || extractTagValue(itemXml, 'description');

      const categoryMatches = Array.from(itemXml.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi)).map(
        (m) => decodeXmlEntities(m[1]).trim()
      );

      if (!title || !link || !looksLikeJobNotification(title, categoryMatches)) {
        continue;
      }

      const plainText = stripHtmlToText(contentHtml);
      const description =
        plainText.length >= 20
          ? plainText.slice(0, 4000)
          : `${title} — Official notification discovered via Maru Gujarat.`;

      const ojasUrl = extractOjasUrlFromHtml(contentHtml);
      const postedDate = pubDateRaw ? new Date(pubDateRaw) : new Date();
      const postedAt = Number.isNaN(postedDate.getTime())
        ? new Date().toISOString()
        : postedDate.toISOString();

      const outcome = await upsertImportedJob({
        title: title.slice(0, 220),
        description,
        departmentName: categoryMatches[0] || 'Gujarat Government / PSU',
        qualification: extractQualificationFromText(plainText),
        vacancies: extractVacanciesFromText(plainText),
        applicationUrl: ojasUrl || link,
        notificationUrl: link,
        applicationDeadline: extractDeadlineFromText(plainText),
        sourceName: 'Maru Gujarat',
        sourceUrl: link,
        sourceJobId: guid.slice(0, 255),
        postedAt,
        defaultStatus,
      });

      if (outcome === 'imported') summary.totalImported += 1;
      else if (outcome === 'updated') summary.totalUpdated += 1;
      else summary.totalDuplicates += 1;
    }

    return summary;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error fetching Maru Gujarat feed.';
    return {
      ...summary,
      status: 'FAILED',
      errorMessage: msg,
    };
  }
}

async function syncOjasGujarat(
  ojasUrl: string,
  defaultStatus: JobStatus
): Promise<SourceSyncSummary> {
  const summary: SourceSyncSummary = {
    sourceName: 'OJAS Gujarat',
    status: 'SUCCESS',
    totalFetched: 0,
    totalImported: 0,
    totalUpdated: 0,
    totalDuplicates: 0,
    errorMessage: null,
  };

  try {
    const targetUrl = ojasUrl.endsWith('.aspx')
      ? ojasUrl
      : `${ojasUrl.replace(/\/$/, '')}/AdvtList.aspx?type=curr`;

    const allowed = await isPathAllowedByRobots(targetUrl);
    if (!allowed) {
      return {
        ...summary,
        status: 'SKIPPED',
        errorMessage: 'Blocked by OJAS Gujarat robots.txt policy.',
      };
    }

    const res = await fetchWithTimeout(targetUrl, 10000);
    if (!res.ok) {
      return {
        ...summary,
        status: 'FAILED',
        errorMessage: `OJAS Gujarat returned HTTP ${res.status}. Use manual Admin-assisted import if OJAS restricts automated access.`,
      };
    }

    const html = await res.text();
    if (/captcha|verify you are human|cloudflare/i.test(html)) {
      return {
        ...summary,
        status: 'FAILED',
        errorMessage:
          'OJAS Gujarat requires interactive verification/CAPTCHA. Automated scraping was skipped; please use manual Admin import.',
      };
    }

    // Attempt to parse public advertisement links if present in static HTML
    const linkMatches = Array.from(
      html.matchAll(/<a[^>]+href=["']([^"']*(?:AdvtDetail|Notification|Advt)[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)
    );

    summary.totalFetched = linkMatches.length;

    if (linkMatches.length === 0) {
      return {
        ...summary,
        status: 'PARTIAL',
        errorMessage:
          'OJAS Gujarat page uses dynamic ASP.NET postbacks without a public RSS/JSON feed. Please use Admin-assisted manual import for official OJAS notifications.',
      };
    }

    for (const m of linkMatches.slice(0, 25)) {
      const rawHref = m[1];
      const title = stripHtmlToText(m[2]);
      if (!title || title.length < 5) continue;

      const resolvedUrl = sanitizeOptionalUrl(new URL(rawHref, targetUrl).toString());
      if (!resolvedUrl) continue;

      const outcome = await upsertImportedJob({
        title: title.slice(0, 220),
        description: `Official Gujarat Government recruitment notification from OJAS Gujarat: ${title}.`,
        departmentName: 'Government of Gujarat (OJAS)',
        qualification: null,
        vacancies: null,
        applicationUrl: resolvedUrl,
        notificationUrl: resolvedUrl,
        applicationDeadline: null,
        sourceName: 'OJAS Gujarat',
        sourceUrl: resolvedUrl,
        sourceJobId: resolvedUrl,
        postedAt: new Date().toISOString(),
        defaultStatus,
      });

      if (outcome === 'imported') summary.totalImported += 1;
      else if (outcome === 'updated') summary.totalUpdated += 1;
      else summary.totalDuplicates += 1;
    }

    return summary;
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : 'Connection error';
    const isTimeout = /abort|timeout/i.test(rawMsg);
    return {
      ...summary,
      status: 'FAILED',
      errorMessage: isTimeout
        ? 'OJAS Gujarat timed out (no public RSS/API available or server unreachable from host). Previously imported jobs were preserved; use manual Admin import if needed.'
        : rawMsg,
    };
  }
}

async function recordSyncLog(summary: SourceSyncSummary, triggeredBy: string): Promise<void> {
  const supabase = createAdminClient();
  await supabase.from('job_sync_logs').insert({
    source_name: summary.sourceName,
    sync_status: summary.status,
    total_fetched: summary.totalFetched,
    total_imported: summary.totalImported,
    total_updated: summary.totalUpdated,
    total_duplicates: summary.totalDuplicates,
    error_message: summary.errorMessage,
    triggered_by: triggeredBy,
  });
}

export async function runGovernmentJobSync(options?: {
  triggeredBy?: string;
}): Promise<FullSyncSummary> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured on the server.');
  }

  const triggeredBy = options?.triggeredBy || 'MANUAL';
  const expiredMarked = await markExpiredJobs();
  const settings = await getJobSyncSettings();
  const defaultStatus: JobStatus = settings?.auto_publish_imported ? 'published' : 'draft';

  const sources: SourceSyncSummary[] = [];

  if (settings?.ojas_enabled ?? true) {
    const ojasRes = await syncOjasGujarat(
      settings?.ojas_url || 'https://ojas.gujarat.gov.in/',
      defaultStatus
    );
    sources.push(ojasRes);
    await recordSyncLog(ojasRes, triggeredBy);
  }

  if (settings?.maru_gujarat_enabled ?? true) {
    const maruRes = await syncMaruGujarat(
      settings?.maru_gujarat_feed_url || 'https://www.marugujarat.in/feed/',
      defaultStatus
    );
    sources.push(maruRes);
    await recordSyncLog(maruRes, triggeredBy);
  }

  const anySuccess = sources.some((s) => s.status === 'SUCCESS' || s.status === 'PARTIAL');
  const syncedAt = new Date().toISOString();

  if (anySuccess && settings) {
    const supabase = createAdminClient();
    await supabase
      .from('job_sync_settings')
      .update({ last_successful_sync_at: syncedAt })
      .eq('id', settings.id);
  }

  return {
    triggeredBy,
    syncedAt,
    expiredMarked,
    sources,
  };
}
