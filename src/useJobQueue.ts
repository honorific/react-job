import {useCallback, useEffect, useRef, useState} from 'react'
import {JobQueue, Job, JobQueueOptions, JobQueueState} from './JobQueue'

export function useJobQueue(options: JobQueueOptions = {}) {
  const queueRef = useRef<JobQueue | null>(null)
  const [state, setState] = useState<JobQueueState>({
    isRunning: false,
    currentJob: null,
    completed: [],
    failed: null,
    error: null,
  })

  if (!queueRef.current) {
    queueRef.current = new JobQueue(options)
  }

  useEffect(() => {
    const unsubscribe = queueRef.current!.subscribe(setState)
    return unsubscribe
  }, [])

  const addJob = useCallback((job: Job) => {
    queueRef.current!.add(job)
  }, [])

  const run = useCallback(async () => {
    await queueRef.current!.run()
  }, [])

  const clear = useCallback(() => {
    queueRef.current!.clear()
  }, [])

  return {
    ...state,
    addJob,
    run,
    clear,
  }
}
