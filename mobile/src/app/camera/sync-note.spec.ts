import { syncNote } from './sync-note';

describe('syncNote', () => {
  it.each([
    [59, 'Synced now'],
    [60, 'Synced 1 min ago'],
    [179, 'Synced 2 min ago'],
    [3600, 'Synced 1 h ago'],
  ])('tells the age of a reading %d seconds old: %s', (seconds, note) => {
    expect(syncNote({ kind: 'synced', atEpochMillis: 0 }, seconds * 1000)).toBe(note);
  });
});
