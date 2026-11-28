import { S as r } from "./session.js";
import { B as u, h as p, p as l } from "./session.js";
class n {
  session;
  constructor(s = {}) {
    this.session = new r({
      ...s,
      slurmDelaysMs: s.slurmDelaysMs ?? { pending: 0, run: 0 }
    });
  }
  get cwd() {
    return this.session.cwd;
  }
  get env() {
    return this.session.env;
  }
  get prompt() {
    return this.session.prompt;
  }
  get pathDirectories() {
    return (this.session.env.PATH ?? "/usr/local/bin:/usr/bin:/bin").split(":").filter(Boolean);
  }
  get processes() {
    return this.session.processes;
  }
  async run(s) {
    const e = await this.session.run(s);
    return {
      stdout: e.stdout,
      stderr: e.stderr,
      code: e.exitCode
    };
  }
}
export {
  u as BASE_SYSTEM_PATH,
  n as CompatShell,
  r as SandboxSession,
  p as hpc4Profile,
  l as parseLoadedModules
};
