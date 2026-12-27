/** Refreshes src/data/commits.json from your public repos. Run: npm run commits */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const repos = ['Vocab', 'Vegas-Agentic-Skills', 'WhisprMute', 'claude-tab-titles', 'AgentCanvas'];
const dir = mkdtempSync(join(tmpdir(), 'commits-')), out = [];
try {
  for (const repo of repos) {
    const to = join(dir, repo);
    execFileSync('git', ['clone', '-q', '--bare', '--filter=blob:none', `https://github.com/ItsDlylan/${repo}`, to], { stdio: 'inherit' });
    const log = execFileSync('git', ['-C', to, 'log', '--no-merges', '--format=%h%x09%ad%x09%an%x09%s', '--date=format:%Y-%m-%dT%H:%M'], { encoding: 'utf8' });
    for (const line of log.trim().split('\n')) { const [hash, at, who, text] = line.split('\t'); if (who !== 'Claude' && !/secret|token|password|client id|api key/i.test(text)) out.push({ hash, at, repo, text }); }
  }
} finally { rmSync(dir, { recursive: true, force: true }); }
out.sort((a, b) => b.at.localeCompare(a.at));
writeFileSync('src/data/commits.json', '[\n' + out.map((c) => JSON.stringify(c)).join(',\n') + '\n]\n');
console.log(`${out.length} commits from ${repos.length} repos`);
