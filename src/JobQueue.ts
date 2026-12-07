export interface Job<T = any> {
  name: string
  execute: () => Promise<T>
  rollback?: () => Promise<void>
}

export interface JobQueueOptions {
  transactional?: boolean
}

type Listener = (state: JobQueueState) => void

export interface JobQueueState {
  isRunning: boolean
  currentJob: string | null
  completed: string[]
  failed: string | null
  error: Error | null
}

export class JobQueue {
  private jobs: Job[] = []
  private transactional: boolean
  private listeners = new Set<Listener>()
  private state: JobQueueState = {
    isRunning: false,
    currentJob: null,
    completed: [],
    failed: null,
    error: null,
  }

  constructor(options: JobQueueOptions = {}) {
    this.transactional = options.transactional ?? false
  }

  add<T>(job: Job<T>): this {
    this.jobs.push(job)
    return this
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => this.listeners.delete(listener)
  }

  private notify() {
    this.listeners.forEach((fn) => fn({...this.state}))
  }

  async run(): Promise<void> {
    if (this.state.isRunning) {
      throw new Error('Queue is already running')
    }

    this.state = {
      isRunning: true,
      currentJob: null,
      completed: [],
      failed: null,
      error: null,
    }
    this.notify()

    const completedJobs: Job[] = []

    for (const job of this.jobs) {
      this.state.currentJob = job.name
      this.notify()

      try {
        await job.execute()
        completedJobs.push(job)
        this.state.completed.push(job.name)
        this.notify()
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        this.state.failed = job.name
        this.state.error = error
        this.notify()

        if (this.transactional) {
          // Rollback in reverse order
          for (let i = completedJobs.length - 1; i >= 0; i--) {
            const done = completedJobs[i]
            if (done.rollback) {
              try {
                await done.rollback()
              } catch (rollbackErr) {
                console.error(
                  `Rollback failed for job "${done.name}":`,
                  rollbackErr,
                )
              }
            }
          }
        }

        this.state.isRunning = false
        this.state.currentJob = null
        this.notify()
        throw error
      }
    }

    this.state.isRunning = false
    this.state.currentJob = null
    this.notify()
  }

  clear() {
    this.jobs = []
  }
}
