export interface Job<T = any> {
    name: string;
    execute: () => Promise<T>;
    rollback?: () => Promise<void>;
}
export interface JobQueueOptions {
    transactional?: boolean;
}
type Listener = (state: JobQueueState) => void;
export interface JobQueueState {
    isRunning: boolean;
    currentJob: string | null;
    completed: string[];
    failed: string | null;
    error: Error | null;
}
export declare class JobQueue {
    private jobs;
    private transactional;
    private listeners;
    private state;
    constructor(options?: JobQueueOptions);
    add<T>(job: Job<T>): this;
    subscribe(listener: Listener): () => void;
    private notify;
    run(): Promise<void>;
    clear(): void;
}
export {};
