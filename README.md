# `@malsuryc/sandbox`

Zero-backend HPC cluster sandbox (**Engine A**: `just-bash` + simulated **Slurm** + **Lmod** + shared `/home` & `/scratch`) designed for static sites and pluggable integration into `hkust-asc/hub`.

## What Engine A provides

- **Real Bash AST & POSIX pipelines in pure TypeScript (`just-bash/browser`)**:
  - Multi-stage pipes (`|`), redirections (`>`, `>>`, `2>`, `2>&1`, `<`), `&&` / `||` / `;`, globs, `for` / `while` / `if`, shell functions, heredocs, `awk`, `sed`, `grep`, `sort`, `uniq`, `cut`, `wc`, `find`, `tar`, `chmod`, and stateful `cwd` / `env` / `$?` across interactive commands.
  - Zero Wasm JSPI requirement and zero `SharedArrayBuffer` / COOP-COEP header hacks — runs in 100% of browsers and on plain GitHub Pages.
- **HPC4-modeled cluster userland**:
  - **Lmod (`module`, `ml`)**: `avail`, `list`, `load`, `unload`, `swap`, `purge`, `show`, `spider` with real Lua modulefiles under `/etc/modulefiles/`, `PATH` / `CUDA_HOME` / `LD_LIBRARY_PATH` rewriting, and version-family auto-replacement (`cuda/12.8` ↔ `cuda/11.8`).
  - **Slurm (`sinfo`, `sbatch`, `squeue`, `sacct`, `scancel`, `scontrol`, `srun`)**: parses `#SBATCH` headers and CLI overrides, enforces partition/GPU/CPU/RAM limits (`gpu-a30`, `gpu-4090d`, `cpu`), runs batch scripts in a clean compute-node shell (`HOSTNAME=gpu01`, `CUDA_VISIBLE_DEVICES`, `%j` log expansion), and transitions jobs `PD → R → CD / F`.
  - **Login vs. compute boundary**: `nvidia-smi` and `vec_bench` refuse to run on `login01` (0 GPUs) and succeed inside `sbatch` / `srun` GPU allocations.
- **Two integration surfaces for `hkust-asc/hub`**:
  - `CompatShell` (`src/engine/compat-shell.ts`): drop-in adapter matching `hkust-asc/hub`'s legacy `Shell` shape (`run()`, `cwd`, `env`, `prompt`, `pathDirectories`, `processes`).
  - `mountSandbox(el, options)` (`src/ui/workbench.ts`): 3-pane practice workbench (synced `job.sh` editor + `login01` terminal + `didact`-style live `Panel[]` inspector with **Reset machine** vs. **Revert code**).

## Quickstart

```sh
npm install
npm run dev      # interactive workbench in browser
npm run check    # node --test suite + tsc + vite production build
```

## Included Practice POC

**`first-gpu-sweep` — First GPU Batch Sweep on HPC4 (`login01` → `gpu-a30`)**:
1. Inspect partitions and toolkits (`sinfo`, `module avail`, `nvidia-smi`).
2. Prepare `/scratch/cadet/results` for job logs and benchmark CSV output.
3. Fix `~/week2-first-job/job.sh` (`--gpus-per-node=1`, `--output=/scratch/cadet/results/slurm-%j.out`, `module load cuda/12.8` inside the batch script, and a `for` loop over `1024 4096 16384`).
4. Submit with `sbatch job.sh` and verify `/scratch/cadet/results/sweep.csv`.
