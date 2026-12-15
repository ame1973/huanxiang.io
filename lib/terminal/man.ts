/** Manual pages + versions for terminal commands. */
export const VERSIONS: Record<string, string> = {
  snake: 'snake 1.2.0 (portal games)',
  tetris: 'tetris 1.3.0 (portal games)',
  '2048': '2048 1.1.0 (portal games)',
  hack: 'hack 3.7.1 — definitely not a real tool',
  sl: 'sl 5.02 (steam locomotive)',
  cmatrix: 'cmatrix 2.0',
  nyancat: 'nyancat 1.5.2',
  coffee: 'coffee 0.9.1 (brew)',
  eva: 'eva 01 — AT Field generator',
  banner: 'banner 2.1 (block-shadow figlet)',
  weather: 'weather 1.0 (open-meteo)',
  cal: 'cal from util-linux 2.40',
  yes: 'yes (GNU coreutils) 9.4',
  telnet: 'telnet 0.17',
};

export function versionOf(cmd: string): string {
  return VERSIONS[cmd] ?? `${cmd} (huanxiang portal coreutils) 1.0`;
}

const PAGES: Record<string, string[]> = {
  snake: ['SNAKE(6)', '', 'NAME', '  snake — eat, grow, do not bite yourself', '', 'SYNOPSIS', '  snake [--speed <ms>] [--help] [--version]', '', 'OPTIONS', '  --speed <ms>  tick interval 40-300, default 130'],
  tetris: ['TETRIS(6)', '', 'NAME', '  tetris — stack the falling blocks', '', 'SYNOPSIS', '  tetris [--level <1-15>] [--help] [--version]', '', 'OPTIONS', '  --level <n>  starting level, default 1'],
  '2048': ['2048(6)', '', 'NAME', '  2048 — merge tiles to reach 2048', '', 'SYNOPSIS', '  2048 [--help] [--version]'],
  hack: ['HACK(6)', '', 'NAME', '  hack — absolutely not a real intrusion tool', '', 'SYNOPSIS', '  hack [--help] [--version]', '', 'DESCRIPTION', '  Simulates a very dramatic intrusion. The AT Field always wins.'],
  ls: ['LS(1)', '', 'NAME', '  ls — list directory contents', '', 'SYNOPSIS', '  ls [-la] [path]'],
  cd: ['CD(1)', '', 'NAME', '  cd — change directory (shell builtin)', '', 'SYNOPSIS', '  cd [path | - | ~]'],
  cat: ['CAT(1)', '', 'NAME', '  cat — print file contents', '', 'SYNOPSIS', '  cat <file>'],
  grep: ['GREP(1)', '', 'NAME', '  grep — search text', '', 'SYNOPSIS', '  grep [-inr] <pattern> [file]'],
  sl: ['SL(6)', '', 'NAME', '  sl — steam locomotive, for mistyped ls', '', 'SYNOPSIS', '  sl [--help] [--version]'],
  eva: ['EVA(6)', '', 'NAME', '  eva — deploy the AT Field', '', 'SYNOPSIS', '  eva [--help] [--version]'],
};

export function manPage(cmd: string, zh: boolean): string[] {
  if (PAGES[cmd]) return PAGES[cmd];
  return [
    `${cmd.toUpperCase()}(1)`,
    '',
    'NAME',
    `  ${cmd} — ${zh ? '終端機指令，試下直接打，呢度唔會整爛嘢。' : 'terminal command. Just try it — nothing here can break.'}`,
    '',
    'SYNOPSIS',
    `  ${cmd} [--help] [--version]`,
  ];
}
