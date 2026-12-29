// One Claude Code run on the studio's Claude plan (the login the Studio runner already uses). No API key, so nothing is billed per call.
import { spawn } from 'node:child_process';
const HOME = process.env.CLAUDE_RUN_HOME ?? `${process.env.LOCALAPPDATA}/bfs-runner/claude`, EXE = process.env.CLAUDE_EXE ?? `${process.env.USERPROFILE}/.local/bin/claude.exe`;
export function askClaude({ prompt, schema, cwd, model = 'sonnet', ms = 150000, tools = true }) {
  const env = { ...process.env, CLAUDE_CONFIG_DIR: HOME, DISABLE_AUTOUPDATER: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1' };
  for (const k of ['CLAUDECODE', 'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_ENTRYPOINT', 'CLOUDFLARE_API_TOKEN', 'SITE_APP_KEY', 'GH_KEY', 'CRM_HOOK_KEY']) delete env[k];
  // It may only open the pictures in its own folder. It cannot write, run anything or go online.
  const args = ['-p', '--output-format', 'json', '--model', model, '--max-turns', '8', ...(tools ? ['--tools', 'Read', '--allowedTools', 'Read(./*)'] : ['--tools', '']), '--permission-mode', 'dontAsk', '--strict-mcp-config', '--setting-sources', '', '--no-session-persistence', '--disable-slash-commands', '--json-schema', JSON.stringify(schema)];
  return new Promise((ok, no) => {
    const c = spawn(EXE, args, { cwd, env, windowsHide: true }), t = setTimeout(() => { c.kill(); no(new Error('Claude took too long. Press Build again.')); }, ms); let out = '', err = '';
    c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { err += d; }); c.on('error', (e) => { clearTimeout(t); no(e); });
    c.on('close', () => {
      clearTimeout(t); let j; try { j = JSON.parse(out); j = Array.isArray(j) ? j.at(-1) : j; } catch { return no(new Error(`Claude gave no answer. ${err.slice(0, 200)}`)); }
      if (!j.structured_output) return no(new Error(/login|auth/i.test(j.result ?? '') ? 'Claude is logged out. Run the Studio runner login once, then press Build again.' : `Claude could not finish: ${String(j.result ?? j.subtype).slice(0, 200)}`));
      ok({ answer: j.structured_output, seconds: Math.round(j.duration_ms / 1000), models: Object.keys(j.modelUsage ?? {}) });
    });
    c.stdin.end(prompt);
  });
}
