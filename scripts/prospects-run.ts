/**
 * Runs the prospect engine locally.
 *
 * Usage:
 *   DEEPSEEK_API_KEY=... npx tsx scripts/prospects-run.ts --dry --limit 3
 *   DEEPSEEK_API_KEY=... NOTION_API_KEY=... npx tsx scripts/prospects-run.ts --limit 10
 *   DEEPSEEK_API_KEY=... npx tsx scripts/prospects-run.ts --track agents --dry --limit 5
 *
 * --dry prints prospects instead of saving them to Notion or posting to Telegram.
 */
import { runProspecting } from '../lib/prospects/run';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

runProspecting({
  track: flag('--track') === 'agents' ? 'Agents' : 'Build/GEO',
  dryRun: args.includes('--dry'),
  limit: flag('--limit') ? Number(flag('--limit')) : undefined,
  log: (m) => console.log(m),
})
  .then((result) => console.log(JSON.stringify(result, null, 2)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
