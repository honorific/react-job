import { Job, JobQueueOptions } from './JobQueue';
export declare function useJobQueue(options?: JobQueueOptions): {
    isRunning: boolean;
    currentJob: string | null;
    completed: string[];
    failed: string | null;
    error: Error | null;
    addJob: (job: Job) => void;
    run: () => Promise<void>;
    clear: () => void;
};
