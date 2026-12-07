import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';
import { artifactPath } from '../domain/artifact-path.js';
import { DomainError, type CompiledArtifact, type Job } from '../domain/models.js';
import type { JobStore } from '../store/store.js';
import type { ArtifactPublisher } from './download-publisher.js';

export interface LocalPublisherOptions {
  store?: JobStore;
  compileLibrary?: boolean;
}

export function writeArtifactsToWorkspace(workspaceDir: string, artifacts: CompiledArtifact[]): number {
  const seen = new Set<string>();
  let written = 0;

  for (const art of artifacts) {
    let relPath: string;
    try {
      relPath = artifactPath(art);
    } catch (err) {
      if (err instanceof DomainError && err.code === 'UNPUBLISHED_TARGET') continue;
      throw err;
    }
    if (seen.has(relPath)) continue;
    seen.add(relPath);


    const destPath = path.join(workspaceDir, relPath);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, art.code, 'utf8');
    written++;
  }
  return written;
}

export async function runWorkspaceLibraryCompile(workspaceDir: string): Promise<void> {
  const scriptPath = path.join(workspaceDir, 'scripts', 'compile-library.mjs');
  if (fs.existsSync(scriptPath)) {
    const mod = (await import(pathToFileURL(scriptPath).href)) as {
      compileLibrary?: (opts?: { rootDir?: string; quiet?: boolean }) => Promise<unknown>;
    };
    if (typeof mod.compileLibrary === 'function') {
      await mod.compileLibrary({ rootDir: workspaceDir, quiet: true });
    }
  }
}

export class LocalWorkspacePublisher implements ArtifactPublisher {
  private readonly store?: JobStore;
  private readonly shouldCompileLibrary: boolean;

  constructor(
    readonly workspaceDir: string,
    opts: LocalPublisherOptions = {}
  ) {
    this.store = opts.store;
    this.shouldCompileLibrary = opts.compileLibrary ?? false;
  }

  name(): string {
    return 'local';
  }

  async publish(job: Job): Promise<void> {
    if (!this.workspaceDir) return;
    const filesWritten = writeArtifactsToWorkspace(this.workspaceDir, job.artifacts);
    if (this.shouldCompileLibrary) {
      await runWorkspaceLibraryCompile(this.workspaceDir);
    }
    job.publishResults = {
      ...(job.publishResults || {}),
      workspaceDir: this.workspaceDir,
      filesWritten,
    };
    if (this.store) {
      await this.store.savePublishResults(job.id, job.publishResults);
    }
  }
}
