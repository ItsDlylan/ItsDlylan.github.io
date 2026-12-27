/** Everything about you that the themes share. Change it here once. */
export const site = {
  /** Which theme the live site uses: ascii | ride | canvas | beat | foil | log */
  theme: 'ascii',
  url: 'https://itsdlylan.github.io',
  name: 'Dylan Schwindt',
  description: 'Dylan Schwindt writes about building and shipping software with AI coding agents.',
  intro: 'I build production software with AI coding agents. This is where I write down how.',
  about: [
    'I’m a full-stack engineer in Joplin, Missouri, by way of Las Vegas. I led an engineering team and shipped Laravel, React and Node apps. Now I build whole applications with coding agents, and I own two of them: Urðr and TCG Elevate.',
    'Which tools I use depends on the problem: Rust and TypeScript when speed matters, Laravel and Inertia for full-stack apps, Swift for macOS.',
  ],
  life: ['Motorcycles', 'Piano, on a 66-key Yamaha', 'Walked on the wing of a plane in Santa Paula', 'Turned 21 alone in Copenhagen'],
  links: [
    { label: 'GitHub', href: 'https://github.com/ItsDlylan' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dylanschwindt/' },
    { label: 'X', href: 'https://x.com/dylanwicke' },
    { label: 'YouTube', href: 'https://www.youtube.com/channel/UCDcPX4h6cZwR8wftVWKAC1A' },
  ],
};

export type Project = { name: string; what: string; stack: string; href?: string };
export const projects: Project[] = [
  { name: 'Urðr', what: 'Run many coding agents at once on one canvas, each in its own worktree', stack: 'Electron, React, Laravel', href: 'https://urdr.ai' },
  { name: 'TCG Elevate', what: 'Inventory and trade tracking for Pokémon card vendors at shows', stack: 'Laravel, Inertia, TypeScript', href: 'https://tcgelevate.com' },
  { name: 'Vocab', what: 'Teaches precise words for prompting AI, then spots them in real prompts', stack: 'Laravel Rust, React, Tauri', href: 'https://github.com/ItsDlylan/Vocab' },
  { name: 'WhisprMute', what: 'Mutes your mic in meetings while you dictate', stack: 'Swift', href: 'https://github.com/ItsDlylan/WhisprMute' },
  { name: 'Vegas Agentic Skills', what: 'Claude Code skills for shipping, testing and browser work', stack: 'JavaScript', href: 'https://github.com/ItsDlylan/Vegas-Agentic-Skills' },
  { name: 'Claude tab titles', what: 'Shows each Claude Code session’s status in its terminal tab', stack: 'Shell', href: 'https://github.com/ItsDlylan/claude-tab-titles' },
];
