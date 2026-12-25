import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseVote, type Votes } from '../../tools/admin/adventureReview/votes';

const folder = 'tools/admin/data/adventure-review';

/** Serve-only, one validated update at a time. Never overwrite malformed feedback. */
export function adventureVotes(input?: unknown, dir = folder) {
  const file = join(dir, 'feedback.json');
  const votes: Votes = Object.create(null);
  if (existsSync(file)) {
    const entries = JSON.parse(readFileSync(file, 'utf8'));
    if (!entries || Array.isArray(entries) || typeof entries !== 'object') throw new Error('Tệp phiếu không hợp lệ');
    for (const [key, value] of Object.entries(entries)) {
      const item = parseVote({ key, value });
      if (!item) throw new Error('Phiếu cũ không hợp lệ, giữ nguyên tệp');
      votes[key] = item.value;
    }
  }
  if (input === undefined) return { status: 200, body: votes };
  const item = parseVote(input);
  if (!item) return { status: 400, body: { error: 'Phiếu không hợp lệ' } };
  votes[item.key] = item.value;
  mkdirSync(dir, { recursive: true });
  const temp = file + '.' + process.pid + '.tmp';
  writeFileSync(temp, JSON.stringify(votes, null, 2) + '\n', 'utf8');
  renameSync(temp, file);
  return { status: 200, body: item };
}
