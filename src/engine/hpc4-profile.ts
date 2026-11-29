import type { ClusterProfile } from './types.ts'

export const hpc4Profile: ClusterProfile = {
  id: 'hpc4-sandbox',
  name: 'HPC4 Teaching Sandbox (Simulated)',
  loginHost: 'login01',
  user: 'cadet',
  homeDir: '/home/cadet',
  scratchDir: '/scratch/cadet',
  mounts: [
    {
      path: '/home/cadet',
      label: '/home/cadet',
      quotaSummary: '200 GB quota · backed up (14d)',
      retentionSummary: 'Keep source code, configs, and sbatch scripts here.',
    },
    {
      path: '/scratch/cadet',
      label: '/scratch/cadet',
      quotaSummary: '500 GB quota · high-speed parallel FS',
      retentionSummary: '60-day inactivity purge, not backed up. Write job outputs & datasets here.',
    },
    {
      path: '/opt/spack',
      label: '/opt/spack',
      quotaSummary: 'Read-only shared software stack',
      retentionSummary: 'Pre-built compilers, MPI, and CUDA toolkits activated via Lmod.',
    },
  ],
  nodes: [
    {
      name: 'login01',
      role: 'login',
      cpuModel: 'Intel(R) Xeon(R) Gold 6448Y',
      sockets: 1,
      coresPerSocket: 16,
      memoryMiB: 65536,
      caches: {
        l1d: '48 KiB (per core)',
        l1i: '32 KiB (per core)',
        l2: '2 MiB (per core)',
        l3: '60 MiB (per socket)',
      },
      state: 'idle',
    },
    {
      name: 'gpu01',
      role: 'compute',
      partition: 'gpu-a30',
      cpuModel: 'Intel(R) Xeon(R) Gold 6448Y',
      sockets: 2,
      coresPerSocket: 32,
      memoryMiB: 524288,
      caches: {
        l1d: '48 KiB (per core)',
        l1i: '32 KiB (per core)',
        l2: '2 MiB (per core)',
        l3: '60 MiB (per socket)',
      },
      gpu: { model: 'NVIDIA A30', memoryMiB: 24576, count: 4 },
      state: 'idle',
    },
    {
      name: 'gpu02',
      role: 'compute',
      partition: 'gpu-a30',
      cpuModel: 'Intel(R) Xeon(R) Gold 6448Y',
      sockets: 2,
      coresPerSocket: 32,
      memoryMiB: 524288,
      caches: {
        l1d: '48 KiB (per core)',
        l1i: '32 KiB (per core)',
        l2: '2 MiB (per core)',
        l3: '60 MiB (per socket)',
      },
      gpu: { model: 'NVIDIA A30', memoryMiB: 24576, count: 4 },
      state: 'idle',
    },
    {
      name: 'gpu03',
      role: 'compute',
      partition: 'gpu-4090d',
      cpuModel: 'AMD EPYC 9354 32-Core Processor',
      sockets: 2,
      coresPerSocket: 32,
      memoryMiB: 524288,
      caches: {
        l1d: '32 KiB (per core)',
        l1i: '32 KiB (per core)',
        l2: '1 MiB (per core)',
        l3: '256 MiB (per socket)',
      },
      gpu: { model: 'NVIDIA GeForce RTX 4090 D', memoryMiB: 24576, count: 4 },
      state: 'idle',
    },
    {
      name: 'cpu01',
      role: 'compute',
      partition: 'cpu',
      cpuModel: 'Intel(R) Xeon(R) Gold 6448Y',
      sockets: 2,
      coresPerSocket: 32,
      memoryMiB: 262144,
      caches: {
        l1d: '48 KiB (per core)',
        l1i: '32 KiB (per core)',
        l2: '2 MiB (per core)',
        l3: '60 MiB (per socket)',
      },
      state: 'idle',
    },
  ],
  partitions: [
    {
      name: 'gpu-a30',
      default: true,
      maxTimeMinutes: 24 * 60,
      nodes: ['gpu01', 'gpu02'],
      summary: '4× NVIDIA A30 (24 GB HBM2) · 64 cores · 512 GiB DDR5',
    },
    {
      name: 'gpu-4090d',
      maxTimeMinutes: 12 * 60,
      nodes: ['gpu03'],
      summary: '4× NVIDIA RTX 4090 D (24 GB GDDR6X) · 64 cores · 512 GiB DDR5',
    },
    {
      name: 'cpu',
      maxTimeMinutes: 48 * 60,
      nodes: ['cpu01'],
      summary: 'CPU-only compute · 64 cores · 256 GiB DDR5 (0 GPUs)',
    },
  ],
  modules: [
    {
      id: 'gcc/13.2',
      family: 'compiler',
      version: '13.2.0',
      default: true,
      summary: 'GNU Compiler Collection 13.2.0 + freestanding Wasm SIMD128 gemm_bench',
      prefix: '/opt/spack/gcc-13.2',
      prependPath: ['/opt/spack/gcc-13.2/bin'],
      prependLdLibraryPath: ['/opt/spack/gcc-13.2/lib64'],
      setenv: {
        CC: '/opt/spack/gcc-13.2/bin/gcc',
        CXX: '/opt/spack/gcc-13.2/bin/g++',
        FC: '/opt/spack/gcc-13.2/bin/gfortran',
      },
      executables: [
        {
          name: 'gcc',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "gcc (Spack GCC) 13.2.0"
  echo "Copyright (C) 2023 Free Software Foundation, Inc."
  exit 0
fi
__hpc_compiler_stub gcc 13.2.0 "$@"
`,
        },
        {
          name: 'g++',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "g++ (Spack GCC) 13.2.0"
  echo "Copyright (C) 2023 Free Software Foundation, Inc."
  exit 0
fi
__hpc_compiler_stub g++ 13.2.0 "$@"
`,
        },
        {
          name: 'gemm_bench',
          script: `#!/bin/bash
__hpc_gemm_bench --toolchain gcc-13.2 "$@"
`,
        },
      ],
    },
    {
      id: 'cuda/11.8',
      family: 'cuda',
      version: '11.8.89',
      summary: 'NVIDIA CUDA Toolkit 11.8 (legacy build)',
      prefix: '/opt/spack/cuda-11.8',
      prependPath: ['/opt/spack/cuda-11.8/bin'],
      prependLdLibraryPath: ['/opt/spack/cuda-11.8/lib64'],
      setenv: {
        CUDA_HOME: '/opt/spack/cuda-11.8',
      },
      executables: [
        {
          name: 'nvcc',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 11.8, V11.8.89"
  exit 0
fi
__hpc_compiler_stub nvcc 11.8 "$@"
`,
        },
        {
          name: 'vec_bench',
          script: `#!/bin/bash
__hpc_vec_bench --cuda-release 11.8 "$@"
`,
        },
        {
          name: 'gemm_bench',
          script: `#!/bin/bash
__hpc_gemm_bench --toolchain cuda-11.8 "$@"
`,
        },
      ],
    },
    {
      id: 'cuda/12.8',
      family: 'cuda',
      version: '12.8.61',
      default: true,
      summary: 'NVIDIA CUDA Toolkit 12.8 + vec_bench & WebGPU/Wasm gemm_bench',
      prefix: '/opt/spack/cuda-12.8',
      prependPath: ['/opt/spack/cuda-12.8/bin'],
      prependLdLibraryPath: ['/opt/spack/cuda-12.8/lib64'],
      setenv: {
        CUDA_HOME: '/opt/spack/cuda-12.8',
      },
      executables: [
        {
          name: 'nvcc',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "nvcc: NVIDIA (R) Cuda compiler driver"
  echo "Cuda compilation tools, release 12.8, V12.8.61"
  echo "Build cuda_12.8.r12.8/compiler.35404655_0"
  exit 0
fi
__hpc_compiler_stub nvcc 12.8 "$@"
`,
        },
        {
          name: 'vec_bench',
          script: `#!/bin/bash
__hpc_vec_bench --cuda-release 12.8 "$@"
`,
        },
        {
          name: 'gemm_bench',
          script: `#!/bin/bash
__hpc_gemm_bench --toolchain cuda-12.8 "$@"
`,
        },
      ],
    },
    {
      id: 'openmpi/5.0',
      family: 'mpi',
      version: '5.0.5',
      default: true,
      summary: 'Open MPI 5.0.5 with Slurm PMI2/PMIx launcher support',
      prefix: '/opt/spack/openmpi-5.0',
      prependPath: ['/opt/spack/openmpi-5.0/bin'],
      prependLdLibraryPath: ['/opt/spack/openmpi-5.0/lib'],
      setenv: {
        MPI_HOME: '/opt/spack/openmpi-5.0',
        MPICC: '/opt/spack/openmpi-5.0/bin/mpicc',
        MPICXX: '/opt/spack/openmpi-5.0/bin/mpicxx',
        MPIFC: '/opt/spack/openmpi-5.0/bin/mpifort',
      },
      executables: [
        {
          name: 'mpirun',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "mpirun (Open MPI) 5.0.5"
  exit 0
fi
__hpc_mpirun "$@"
`,
        },
        {
          name: 'mpiexec',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "mpiexec (Open MPI) 5.0.5"
  exit 0
fi
__hpc_mpirun "$@"
`,
        },
        {
          name: 'mpicc',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "gcc (Spack GCC / Open MPI 5.0.5 wrapper) 13.2.0"
  exit 0
fi
__hpc_compiler_stub mpicc 5.0.5 "$@"
`,
        },
        {
          name: 'mpicxx',
          script: `#!/bin/bash
if [ "$1" = "--version" ] || [ "$1" = "-V" ]; then
  echo "g++ (Spack GCC / Open MPI 5.0.5 wrapper) 13.2.0"
  exit 0
fi
__hpc_compiler_stub mpicxx 5.0.5 "$@"
`,
        },
      ],
    },
  ],
  initialProcesses: [
    { pid: 1042, user: 'cadet', cpu: 0.1, memoryMiB: 14, command: '-bash' },
    { pid: 1188, user: 'root', cpu: 0.2, memoryMiB: 32, command: ' munged' },
  ],
}
