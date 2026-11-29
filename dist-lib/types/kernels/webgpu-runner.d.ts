import type { WebGpuSupportStatus, WgslCompilationDiagnostic } from './types.js';
export declare const GPU_BUFFER_USAGE: {
    readonly MAP_READ: 1;
    readonly COPY_SRC: 4;
    readonly COPY_DST: 8;
    readonly UNIFORM: 64;
    readonly STORAGE: 128;
    readonly QUERY_RESOLVE: 512;
};
export declare const GPU_MAP_MODE_READ = 1;
export interface GpuCompilationMessageLike {
    readonly type: 'error' | 'warning' | 'info';
    readonly lineNum: number;
    readonly linePos: number;
    readonly message: string;
}
export interface GpuShaderModuleLike {
    getCompilationInfo?(): Promise<{
        readonly messages: readonly GpuCompilationMessageLike[];
    }>;
}
export interface GpuBufferLike {
    mapAsync(mode: number): Promise<void>;
    getMappedRange(): ArrayBuffer;
    unmap(): void;
    destroy(): void;
}
export interface GpuBindGroupLayoutLike {
}
export interface GpuBindGroupLike {
}
export interface GpuComputePipelineLike {
    getBindGroupLayout(index: number): GpuBindGroupLayoutLike;
}
export interface GpuComputePassEncoderLike {
    setPipeline(pipeline: GpuComputePipelineLike): void;
    setBindGroup(index: number, bindGroup: GpuBindGroupLike): void;
    dispatchWorkgroups(x: number, y?: number, z?: number): void;
    end(): void;
}
export interface GpuQuerySetLike {
    destroy(): void;
}
export interface GpuComputePassTimestampWritesLike {
    readonly querySet: GpuQuerySetLike;
    readonly beginningOfPassWriteIndex?: number;
    readonly endOfPassWriteIndex?: number;
}
export interface GpuCommandBufferLike {
}
export interface GpuCommandEncoderLike {
    beginComputePass(descriptor?: {
        readonly timestampWrites?: GpuComputePassTimestampWritesLike;
    }): GpuComputePassEncoderLike;
    resolveQuerySet?(querySet: GpuQuerySetLike, firstQuery: number, queryCount: number, destination: GpuBufferLike, destinationOffset: number): void;
    copyBufferToBuffer(source: GpuBufferLike, sourceOffset: number, destination: GpuBufferLike, destinationOffset: number, size: number): void;
    finish(): GpuCommandBufferLike;
}
export interface GpuQueueLike {
    writeBuffer(buffer: GpuBufferLike, bufferOffset: number, data: ArrayBufferView | ArrayBuffer): void;
    submit(commandBuffers: readonly GpuCommandBufferLike[]): void;
    onSubmittedWorkDone?(): Promise<void>;
}
export interface GpuDeviceLike {
    readonly queue: GpuQueueLike;
    readonly features?: {
        has(feature: string): boolean;
    };
    createShaderModule(descriptor: {
        readonly code: string;
    }): GpuShaderModuleLike;
    createBuffer(descriptor: {
        readonly size: number;
        readonly usage: number;
        readonly mappedAtCreation?: boolean;
    }): GpuBufferLike;
    createQuerySet?(descriptor: {
        readonly type: 'timestamp';
        readonly count: number;
    }): GpuQuerySetLike;
    createComputePipelineAsync?(descriptor: {
        readonly layout: 'auto';
        readonly compute: {
            readonly module: GpuShaderModuleLike;
            readonly entryPoint: string;
        };
    }): Promise<GpuComputePipelineLike>;
    createComputePipeline(descriptor: {
        readonly layout: 'auto';
        readonly compute: {
            readonly module: GpuShaderModuleLike;
            readonly entryPoint: string;
        };
    }): GpuComputePipelineLike;
    createBindGroup(descriptor: {
        readonly layout: GpuBindGroupLayoutLike;
        readonly entries: readonly {
            readonly binding: number;
            readonly resource: {
                readonly buffer: GpuBufferLike;
            };
        }[];
    }): GpuBindGroupLike;
    createCommandEncoder(): GpuCommandEncoderLike;
    pushErrorScope?(filter: 'validation' | 'out-of-memory' | 'internal'): void;
    popErrorScope?(): Promise<{
        readonly message: string;
    } | null>;
    destroy?(): void;
}
export interface GpuAdapterInfoLike {
    readonly vendor?: string;
    readonly architecture?: string;
    readonly device?: string;
    readonly description?: string;
}
export interface GpuAdapterLike {
    readonly info?: GpuAdapterInfoLike;
    readonly features?: {
        has(feature: string): boolean;
    };
    requestAdapterInfo?(): Promise<GpuAdapterInfoLike>;
    requestDevice(descriptor?: {
        readonly requiredFeatures?: readonly string[];
    }): Promise<GpuDeviceLike>;
}
export interface GpuNavigatorLike {
    requestAdapter(options?: {
        readonly powerPreference?: 'high-performance' | 'low-power';
    }): Promise<GpuAdapterLike | null>;
}
export declare class WgslCompilationError extends Error {
    readonly diagnostics: readonly WgslCompilationDiagnostic[];
    constructor(message: string, diagnostics: readonly WgslCompilationDiagnostic[]);
}
export interface WebGpuRunInput {
    readonly wgslSource: string;
    readonly n: number;
    readonly aF64: Float64Array;
    readonly bF64: Float64Array;
    readonly warmupRuns: number;
    readonly timedRuns: number;
}
export interface WebGpuRunOutput {
    readonly cOutput: Float32Array;
    readonly samplesMs: readonly number[];
    readonly warmupRuns: number;
    readonly shaderCompileMs: number;
    readonly timingSource: 'gpu-timestamp-query' | 'gpu-queue-fence';
    readonly diagnostics: readonly WgslCompilationDiagnostic[];
}
export declare function parseWgslDispatchSpec(wgslSource: string): {
    readonly entryPoint: string;
    readonly workgroupX: number;
    readonly workgroupY: number;
    readonly workgroupZ: number;
    readonly threadCoarsening: number;
    readonly effectiveTileX: number;
    readonly effectiveTileY: number;
};
export declare class WebGpuRunner {
    private readonly injectedGpu;
    private device;
    private hasTimestampQuery;
    private status;
    private probePromise;
    private disposed;
    constructor(options?: {
        readonly gpu?: GpuNavigatorLike | null;
    });
    get supportStatus(): WebGpuSupportStatus;
    probe(): Promise<WebGpuSupportStatus>;
    private initDevice;
    run(input: WebGpuRunInput): Promise<WebGpuRunOutput>;
    dispose(): void;
}
