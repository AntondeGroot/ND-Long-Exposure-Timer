import { COMMON_FILTERS } from '../filters/nd-filter';
import type { FilterBag } from '../filters/filter-bag';
import { APERTURES, STANDARD_ISOS } from '../recipe/camera-ladders';
import { DEFAULT_SETTINGS, DELAYS_SECONDS, type Settings } from './settings';

const STORAGE_KEY = 'settings';

/** Filters are saved by name, so that a corrected stop value reaches phones already in use. */
export function saveSettings({ filterBag, ...limits }: Settings): void {
  const filters = filterBag.map((filter) => filter.name);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...limits, filters }));
  } catch (error) {
    // Losing a setting at the next start beats stopping now.
    console.error('Could not save the settings', error);
  }
}

/** Anything missing, damaged or no longer known falls back to the default for that setting. */
export function savedSettings(): Settings {
  const saved = readSaved();
  const simple = {
    highestIso: oneOf(STANDARD_ISOS, saved['highestIso'], DEFAULT_SETTINGS.highestIso),
    delaySeconds: oneOf(DELAYS_SECONDS, saved['delaySeconds'], DEFAULT_SETTINGS.delaySeconds),
    nightMode: saved['nightMode'] === true,
  };
  return { ...simple, ...lensOf(saved), filterBag: bagOf(saved['filters']) };
}

function readSaved(): Record<string, unknown> {
  try {
    return Object(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}'));
  } catch {
    return {};
  }
}

function lensOf(
  saved: Record<string, unknown>,
): Pick<Settings, 'lowestAperture' | 'highestAperture'> {
  const { lowestAperture, highestAperture } = DEFAULT_SETTINGS;
  const lowest = oneOf(APERTURES, saved['lowestAperture'], lowestAperture);
  const highest = oneOf(APERTURES, saved['highestAperture'], highestAperture);
  if (lowest > highest) return { lowestAperture, highestAperture };
  return { lowestAperture: lowest, highestAperture: highest };
}

function bagOf(names: unknown): FilterBag {
  if (!Array.isArray(names)) return DEFAULT_SETTINGS.filterBag;
  return COMMON_FILTERS.filter((filter) => names.includes(filter.name));
}

function oneOf(allowed: readonly number[], value: unknown, fallback: number): number {
  return allowed.find((candidate) => candidate === value) ?? fallback;
}
