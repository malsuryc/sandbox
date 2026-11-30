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
      filesystem: 'nfs-home:/export/home/cadet',
      sizeGiB: 200,
      softQuotaGiB: 190,
      baseUsedGiB: 142,
      baseUsedInodes: 49420,
      inodeSoftLimit: 49500,
      inodeHardLimit: 50000,
      quotaSummary: '200 GB · 50k inode cap · backed up (14d)',
      retentionSummary: 'Keep source code, configs, sbatch scripts, and compact summaries here; never dump checkpoint shards.',
    },
    {
      path: '/scratch/cadet',
      label: '/scratch/cadet',
      filesystem: 'lustre:/scratch/cadet',
      sizeGiB: 500,
      softQuotaGiB: 480,
      baseUsedGiB: 18,
      baseUsedInodes: 1240,
      inodeSoftLimit: 1800000,
      inodeHardLimit: 2000000,
      quotaSummary: '500 GB · 2.0M inodes · parallel Lustre scratch',
      retentionSummary: '60-day inactivity purge, not backed up. Stream checkpoints, logs, & large datasets here.',
    },
    {
      path: '/opt/spack',
      label: '/opt/spack',
      filesystem: 'cvmfs:/opt/spack',
      sizeGiB: 500,
      baseUsedGiB: 320,
      baseUsedInodes: 410000,
      inodeHardLimit: 2000000,
      readOnly: true,
      quotaSummary: 'Read-only shared Spack binary cache',
      retentionSummary: 'Pre-built compilers, MPI, and CUDA toolkits inspected with spack find -p and activated via Lmod.',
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
      spackSpec: 'gcc@13.2.0%gcc@11.4.1 arch=linux-rocky9-x86_64_v4',
      spackHash: '7k2m4p9',
      spackVariants: '+binutils+piclibs~bootstrap languages=c,c++,fortran',
      spackDeps: [
        'gmp@6.3.0/3a9f12c',
        'mpfr@4.2.1/8c4d01e',
        'mpc@1.3.1/5b71e90',
        'zlib-ng@2.1.6/2e8a41b',
      ],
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
      spackSpec: 'cuda@11.8.89%gcc@13.2.0 arch=linux-rocky9-x86_64_v4',
      spackHash: 'b91e3c4',
      spackVariants: '~allow-unsupported-compilers~dev',
      spackDeps: ['libxml2@2.10.4/9d1c72a', 'zlib-ng@2.1.6/2e8a41b'],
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
        {
          name: 'gpu_train',
          script: `#!/bin/bash
__hpc_gpu_train --cuda-release 11.8 "$@"
`,
        },
      ],
    },
    {
      id: 'cuda/12.8',
      family: 'cuda',
      version: '12.8.61',
      default: true,
      summary: 'NVIDIA CUDA Toolkit 12.8 + NCCL gpu_train, vec_bench & WebGPU/Wasm gemm_bench',
      prefix: '/opt/spack/cuda-12.8',
      spackSpec: 'cuda@12.8.61%gcc@13.2.0 arch=linux-rocky9-x86_64_v4',
      spackHash: 'f4c8a91',
      spackVariants: '+nccl cuda_arch=80,89 ~allow-unsupported-compilers',
      spackDeps: [
        'nccl@2.23.4-1/6e2b90f',
        'libxml2@2.10.4/9d1c72a',
        'zlib-ng@2.1.6/2e8a41b',
      ],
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
        {
          name: 'gpu_train',
          script: `#!/bin/bash
__hpc_gpu_train --cuda-release 12.8 "$@"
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
      spackSpec: 'openmpi@5.0.5%gcc@13.2.0 arch=linux-rocky9-x86_64_v4',
      spackHash: 'c3d91e2',
      spackVariants: '+cuda+pmix fabrics=ucx schedulers=slurm',
      spackDeps: [
        'hwloc@2.11.1/4f2a88d',
        'pmix@5.0.2/1b8c54e',
        'ucx@1.17.0+cuda/7a5e30c',
      ],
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
