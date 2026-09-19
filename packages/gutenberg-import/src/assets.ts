import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

import type { GutenbergAsset } from './types.js';

export async function copyAssets(
  assets: readonly GutenbergAsset[],
  publicDir: string,
): Promise<string[]> {
  const copied: string[] = [];
  if (assets.length === 0) {
    return copied;
  }

  await mkdir(publicDir, { recursive: true });

  for (const asset of assets) {
    const destination = path.join(publicDir, asset.fileName);
    await copyFile(asset.sourcePath, destination);
    copied.push(destination);
  }

  return copied;
}

export function collectAssets(
  opening: GutenbergAsset | undefined,
  pages: ReadonlyArray<{ asset?: GutenbergAsset }>,
): GutenbergAsset[] {
  const byFile = new Map<string, GutenbergAsset>();
  for (const asset of [opening, ...pages.map((page) => page.asset)]) {
    if (asset) {
      byFile.set(asset.fileName, asset);
    }
  }
  return [...byFile.values()];
}
