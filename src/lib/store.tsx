import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import {
  auditEvents as seedAudit,
  commitments as seedCommitments,
  conflicts as seedConflicts,
  currentUser,
  decisions as seedDecisions,
  meetings as seedMeetings,
  notifications as seedNotifications,
  openQuestions as seedQuestions,
  tasks as seedTasks,
} from './data'
import type {
  AuditEvent,
  Commitment,
  Conflict,
  Decision,
  Meeting,
  Notification,
  OpenQuestion,
  Task,
  TaskStatus,
  Toast,
} from './types'

interface Store {
  meetings: Meeting[]
  tasks: Task[]
  decisions: Decision[]
  commitments: Commitment[]
  openQuestions: OpenQuestion[]
  conflicts: Conflict[]
  notifications: Notification[]
  audit: AuditEvent[]
  toasts: Toast[]
  activeProjectId: string
  setActiveProject: (id: string) => void
  toast: (t: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
  updateTask: (id: string, patch: Partial<Task>, note?: string) => void
  setTaskStatus: (id: string, status: TaskStatus) => void
  createTask: (task: Partial<Task> & { title: string }) => Task
  approveTasks: (ids: string[]) => void
  rejectTask: (id: string, reason: string) => void
  approveDecision: (id: string) => void
  resolveConflict: (id: string, resolution: Conflict['status'], note: string) => void
  updateConflictStatus: (id: string, resolution: Conflict['status']) => void
  requestClarification: (questionId: string) => void
  answerQuestion: (questionId: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  addMeeting: (meeting: Meeting) => void
  setMeetingStatus: (id: string, status: Meeting['status']) => void
  addAudit: (event: Omit<AuditEvent, 'id' | 'time'> & { time?: string }) => void
  logActivity: (action: string, resource: string, detail: string, category?: AuditEvent['category']) => void
}

const StoreContext = createContext<Store | null>(null)

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

let auditCounter = 100
let toastCounter = 0
let taskCounter = 100

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [meetings, setMeetings] = useState<Meeting[]>(() => clone(seedMeetings))
  const [tasks, setTasks] = useState<Task[]>(() => clone(seedTasks))
  const [decisions, setDecisions] = useState<Decision[]>(() => clone(seedDecisions))
  const [commitments] = useState<Commitment[]>(() => clone(seedCommitments))
  const [openQuestions, setOpenQuestions] = useState<OpenQuestion[]>(() => clone(seedQuestions))
  const [conflicts, setConflicts] = useState<Conflict[]>(() => clone(seedConflicts))
  const [notifications, setNotifications] = useState<Notification[]>(() => clone(seedNotifications))
  const [audit, setAudit] = useState<AuditEvent[]>(() => clone(seedAudit))
  const [toasts, setToasts] = useState<Toast[]>([])
  const [activeProjectId, setActiveProjectId] = useState('p_v2')

  const toast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = `t${++toastCounter}`
    setToasts((prev) => [...prev, { ...t, id }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id))
    }, 5200)
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addAudit = useCallback<Store['addAudit']>((event) => {
    setAudit((prev) => [
      {
        id: `a${++auditCounter}`,
        time: event.time ?? '2026-10-28T16:12:00',
        actor: event.actor,
        action: event.action,
        resource: event.resource,
        detail: event.detail,
        category: event.category,
        source: event.source,
      },
      ...prev,
    ])
  }, [])

  const logActivity = useCallback<Store['logActivity']>(
    (action, resource, detail, category = 'Workspace') => {
      addAudit({
        actor: currentUser.name,
        action,
        resource,
        detail,
        category,
        source: 'UI',
        time: '2026-10-28T16:12:00',
      })
    },
    [addAudit],
  )

  const updateTask = useCallback<Store['updateTask']>(
    (id, patch, note) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
      const task = tasks.find((t) => t.id === id)
      if (task) {
        logActivity(
          'Edited task',
          task.title,
          note ?? Object.keys(patch).map((k) => `${k} updated`).join(', '),
          'Task',
        )
      }
    },
    [tasks, logActivity],
  )

  const setTaskStatus = useCallback<Store['setTaskStatus']>(
    (id, status) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, status, completedAt: status === 'Completed' ? '2026-10-28T16:12:00' : undefined }
            : t,
        ),
      )
      const task = tasks.find((t) => t.id === id)
      if (task) logActivity('Updated task status', task.title, `Status changed to ${status}.`, 'Task')
    },
    [tasks, logActivity],
  )

  const createTask = useCallback<Store['createTask']>(
    (partial) => {
      const task: Task = {
        id: `t_${++taskCounter}`,
        title: partial.title,
        description: partial.description ?? '',
        ownerId: partial.ownerId ?? 'u_avery',
        deadline: partial.deadline ?? null,
        priority: partial.priority ?? 'Medium',
        status: partial.status ?? 'Backlog',
        projectId: partial.projectId ?? activeProjectId,
        meetingId: partial.meetingId ?? 'm2',
        evidenceId: partial.evidenceId ?? '',
        confidence: partial.confidence ?? 'High',
        approval: partial.approval ?? 'approved',
        dependencies: partial.dependencies ?? [],
        createdAt: '2026-10-28T16:12:00',
      }
      setTasks((prev) => [task, ...prev])
      logActivity('Created task', task.title, 'Manually created from the task workspace.', 'Task')
      return task
    },
    [activeProjectId, logActivity],
  )

  const approveTasks = useCallback<Store['approveTasks']>(
    (ids) => {
      setTasks((prev) =>
        prev.map((t) => (ids.includes(t.id) ? { ...t, approval: 'approved' as const, needsDeadline: false } : t)),
      )
      logActivity(
        'Approved tasks',
        `${ids.length} task${ids.length === 1 ? '' : 's'}`,
        `Approved from the human review queue. Published to the internal project workspace only.`,
        'Approval',
      )
      toast({
        tone: 'success',
        title: `${ids.length} task${ids.length === 1 ? '' : 's'} approved`,
        description: 'Added to the V2 Product Launch workspace. No external tools were notified.',
      })
    },
    [logActivity, toast],
  )

  const rejectTask = useCallback<Store['rejectTask']>(
    (id, reason) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, approval: 'rejected' as const } : t)))
      const task = tasks.find((t) => t.id === id)
      if (task) logActivity('Rejected proposal', task.title, reason, 'Approval')
      toast({ tone: 'info', title: 'Proposal rejected', description: 'Nothing was published. The source meeting stays unchanged.' })
    },
    [tasks, logActivity, toast],
  )

  const approveDecision = useCallback<Store['approveDecision']>(
    (id) => {
      setDecisions((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'approved' as const } : d)))
      const decision = decisions.find((d) => d.id === id)
      if (decision) logActivity('Approved decision', decision.title, 'Human approval recorded with evidence.', 'Approval')
      toast({ tone: 'success', title: 'Decision approved', description: 'Organizational memory updated.' })
    },
    [decisions, logActivity, toast],
  )

  const resolveConflict = useCallback<Store['resolveConflict']>(
    (id, resolution, note) => {
      const conflict = conflicts.find((c) => c.id === id)
      if (!conflict) return
      setConflicts((prev) => prev.map((c) => (c.id === id ? { ...c, status: resolution } : c)))

      if (resolution === 'Approved revision') {
        setDecisions((prev) =>
          prev.map((d) => {
            if (d.id === conflict.previousDecisionId) return { ...d, status: 'superseded' as const }
            if (d.id === conflict.proposedDecisionId) return { ...d, status: 'approved' as const }
            return d
          }),
        )
      }
      if (resolution === 'Retained previous') {
        setDecisions((prev) =>
          prev.map((d) => (d.id === conflict.proposedDecisionId ? { ...d, status: 'rejected' as const } : d)),
        )
      }
      if (resolution === 'Clarification requested') {
        setDecisions((prev) =>
          prev.map((d) => (d.id === conflict.proposedDecisionId ? { ...d, status: 'proposed' as const } : d)),
        )
        setOpenQuestions((prev) => [
          {
            id: `q${prev.length + 1}`,
            question: 'Does 15 November hold through the holiday change freeze?',
            meetingId: 'm2',
            status: 'Clarification requested',
            ownerId: 'u_marcus',
          },
          ...prev,
        ])
      }
      logActivity('Resolved conflict', conflict.title, `${resolution}. ${note}` , 'Decision')
      toast({
        tone: resolution === 'Approved revision' ? 'success' : 'info',
        title: resolution === 'Approved revision' ? 'Revised decision approved' : `Conflict marked: ${resolution}`,
        description:
          resolution === 'Approved revision'
            ? 'The previous decision is superseded in memory — it is not deleted.'
            : 'Awaiting clarification. The approved decision remains authoritative.',
      })
    },
    [conflicts, logActivity, toast],
  )

  const updateConflictStatus = useCallback<Store['updateConflictStatus']>((id, resolution) => {
    setConflicts((prev) => prev.map((c) => (c.id === id ? { ...c, status: resolution } : c)))
  }, [])

  const requestClarification = useCallback<Store['requestClarification']>(
    (questionId) => {
      setOpenQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, status: 'Clarification requested' as const } : q)),
      )
      logActivity('Requested clarification', 'Open question', `Clarification requested for question ${questionId}.`, 'Decision')
      toast({ tone: 'info', title: 'Clarification requested', description: 'The owner will be asked in the next review.' })
    },
    [logActivity, toast],
  )

  const answerQuestion = useCallback<Store['answerQuestion']>(
    (questionId) => {
      setOpenQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? { ...q, status: 'Answered' as const } : q)),
      )
      toast({ tone: 'success', title: 'Question marked answered', description: 'Memory updated with the resolution.' })
      logActivity('Answered question', 'Open question', `Marked question ${questionId} as answered.`, 'Decision')
    },
    [logActivity, toast],
  )

  const markNotificationRead = useCallback<Store['markNotificationRead']>((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const addMeeting = useCallback<Store['addMeeting']>((meeting) => {
    setMeetings((prev) => [meeting, ...prev.filter((m) => m.id !== meeting.id)])
  }, [])

  const setMeetingStatus = useCallback<Store['setMeetingStatus']>((id, status) => {
    setMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)))
  }, [])

  const value = useMemo<Store>(
    () => ({
      meetings,
      tasks,
      decisions,
      commitments,
      openQuestions,
      conflicts,
      notifications,
      audit,
      toasts,
      activeProjectId,
      setActiveProject: setActiveProjectId,
      toast,
      dismissToast,
      updateTask,
      setTaskStatus,
      createTask,
      approveTasks,
      rejectTask,
      approveDecision,
      resolveConflict,
      updateConflictStatus,
      requestClarification,
      answerQuestion,
      markNotificationRead,
      markAllNotificationsRead,
      addMeeting,
      setMeetingStatus,
      addAudit,
      logActivity,
    }),
    [
      meetings,
      tasks,
      decisions,
      commitments,
      openQuestions,
      conflicts,
      notifications,
      audit,
      toasts,
      activeProjectId,
      toast,
      dismissToast,
      updateTask,
      setTaskStatus,
      createTask,
      approveTasks,
      rejectTask,
      approveDecision,
      resolveConflict,
      updateConflictStatus,
      requestClarification,
      answerQuestion,
      markNotificationRead,
      markAllNotificationsRead,
      addMeeting,
      setMeetingStatus,
      addAudit,
      logActivity,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useApp() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export function useApprovalCount() {
  const { tasks } = useApp()
  return tasks.filter((t) => t.approval === 'proposed').length
}
