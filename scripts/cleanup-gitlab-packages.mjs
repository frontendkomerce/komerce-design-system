#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

export function isDevPackageVersion(version) {
  return typeof version === 'string' && /-dev\./.test(version);
}

function parseSemverParts(version) {
  const [core, pre = ''] = String(version || '').split('-', 2);
  const [major = 0, minor = 0, patch = 0] = core.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const preParts = pre
    ? pre.split('.').map((seg) => (/^\d+$/.test(seg) ? Number.parseInt(seg, 10) : seg))
    : [];
  return { major, minor, patch, preParts };
}

export function compareSemverDesc(a, b) {
  const pa = parseSemverParts(a.version);
  const pb = parseSemverParts(b.version);

  if (pa.major !== pb.major) return pb.major - pa.major;
  if (pa.minor !== pb.minor) return pb.minor - pa.minor;
  if (pa.patch !== pb.patch) return pb.patch - pa.patch;

  const len = Math.max(pa.preParts.length, pb.preParts.length);
  for (let i = 0; i < len; i++) {
    const sa = pa.preParts[i];
    const sb = pb.preParts[i];
    if (sa === undefined) return -1;
    if (sb === undefined) return 1;
    if (typeof sa === 'number' && typeof sb === 'number') {
      if (sa !== sb) return sb - sa;
    } else {
      const cmp = String(sb).localeCompare(String(sa));
      if (cmp !== 0) return cmp;
    }
  }

  const ta = Date.parse(a.created_at || '') || 0;
  const tb = Date.parse(b.created_at || '') || 0;
  return tb - ta;
}

export function selectPackagesToDelete(packages, keepCount = 5) {
  const limit = Math.max(0, Number.parseInt(String(keepCount), 10) || 0);
  const byName = new Map();

  for (const pkg of packages) {
    if (!pkg || !isDevPackageVersion(pkg.version)) continue;
    const list = byName.get(pkg.name) || [];
    list.push(pkg);
    byName.set(pkg.name, list);
  }

  const toDelete = [];
  for (const list of byName.values()) {
    list.sort(compareSemverDesc);
    if (list.length > limit) {
      toDelete.push(...list.slice(limit));
    }
  }
  return toDelete;
}

export async function cleanupGitlabPackages({
  apiV4Url = process.env.CI_API_V4_URL || '',
  projectId = process.env.CI_PROJECT_ID || '',
  token = process.env.GITLAB_CLEANUP_TOKEN || '',
  keepCount = Number.parseInt(process.env.KEEP_DEV_VERSIONS || '5', 10),
  scopePrefix = '@komerce-design/',
  dryRun = false,
  fetchImpl = fetch,
} = {}) {
  if (!token) {
    console.log('[cleanup-gitlab] GITLAB_CLEANUP_TOKEN not set; skipping dev package retention cleanup.');
    return { skipped: true, deleted: [] };
  }
  if (!apiV4Url || !projectId) {
    throw new Error('Missing CI_API_V4_URL or CI_PROJECT_ID for GitLab package cleanup.');
  }

  const allPackages = [];
  for (let page = 1; page <= 50; page++) {
    const url = `${apiV4Url}/projects/${projectId}/packages?package_type=npm&per_page=100&page=${page}`;
    const res = await fetchImpl(url, {
      headers: { 'PRIVATE-TOKEN': token },
    });
    if (!res.ok) {
      throw new Error(`Failed to list GitLab packages (${res.status} ${res.statusText})`);
    }
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    allPackages.push(...batch);
    if (batch.length < 100) break;
  }

  const scoped = allPackages.filter((pkg) => typeof pkg?.name === 'string' && pkg.name.startsWith(scopePrefix));
  const candidates = selectPackagesToDelete(scoped, keepCount);

  const deleted = [];
  for (const pkg of candidates) {
    if (dryRun) {
      console.log(`[cleanup-gitlab] [dry-run] Would delete ${pkg.name}@${pkg.version} (id=${pkg.id})`);
      deleted.push(pkg);
      continue;
    }

    const delUrl = `${apiV4Url}/projects/${projectId}/packages/${pkg.id}`;
    const delRes = await fetchImpl(delUrl, {
      method: 'DELETE',
      headers: { 'PRIVATE-TOKEN': token },
    });
    if (!delRes.ok) {
      throw new Error(`Failed to delete ${pkg.name}@${pkg.version} (${delRes.status} ${delRes.statusText})`);
    }
    console.log(`[cleanup-gitlab] Deleted old dev package ${pkg.name}@${pkg.version} (id=${pkg.id})`);
    deleted.push(pkg);
  }

  console.log(`[cleanup-gitlab] Done. ${deleted.length} old dev package(s) removed (keep=${keepCount}).`);
  return { skipped: false, deleted };
}

function parseArgs(argv) {
  const opts = { dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dry-run') opts.dryRun = true;
    else if (argv[i] === '--keep' && argv[i + 1]) opts.keepCount = Number.parseInt(argv[++i], 10);
  }
  return opts;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  cleanupGitlabPackages(parseArgs(process.argv.slice(2))).catch((err) => {
    console.error('[cleanup-gitlab] Error:', err?.message || err);
    process.exit(1);
  });
}
