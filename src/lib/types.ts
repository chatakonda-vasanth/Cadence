export type Role = 'Administrator' | 'Project Manager' | 'Team Leader' | 'Member' | 'Viewer'

export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low'

export type TaskStatus = 'Backlog' | 'To Do' | 'In Progress' | 'In Review' | 'Completed'

export type Confidence = 'High' | 'Medium' | 'Low'

export type ApprovalState = 'proposed' | 'approved' | 'edited' | 'rejected'

export type DecisionStatus = 'approved' | 'proposed' | 'superseded' | 'rejected'

export interface Member {
  id: string
  name: string
  initials: string
  title: string
  team: string
  email: string
  role: Role
  timezone: string
  status: 'Active' | 'Invited' | 'Deactivated'
  lastActive: string
  tone: string
}

export interface TranscriptSegment {
  id: string
  meetingId: string
  speaker: string
  start: string
  topic: string
  text: string
  important?: boolean
}

export interface Evidence {
  id: string
  meetingId: string
  segmentId: string
  explanation: string
  confidence: Confidence
}

export interface Task {
  id: string
  title: string
  description: string
  ownerId: string
  deadline: string | null
  priority: Priority
  status: TaskStatus
  projectId: string
  meetingId: string
  evidenceId: string
  confidence: Confidence
  approval: ApprovalState
  dependencies: string[]
  createdAt: string
  completedAt?: string
  needsDeadline?: boolean
  duplicateOf?: string
}

export interface Decision {
  id: string
  title: string
  detail: string
  status: DecisionStatus
  ownerId: string
  meetingId: string
  evidenceId: string
  decidedOn: string
  effectiveDate?: string
  confidence: Confidence
  impact: string
}

export interface Commitment {
  id: string
  memberId: string
  statement: string
  deadline: string | null
  status: 'On track' | 'At risk' | 'Incomplete' | 'Met'
  meetingId: string
  evidenceId?: string
}

export interface OpenQuestion {
  id: string
  question: string
  meetingId: string
  status: 'Unresolved' | 'Clarification requested' | 'Answered'
  ownerId: string
}

export interface Conflict {
  id: string
  title: string
  previousDecisionId: string
  proposedDecisionId: string
  previousDate: string
  proposedDate: string
  impact: string
  recommendation: string
  status: 'Open' | 'Approved revision' | 'Retained previous' | 'Clarification requested'
  detectedAt: string
  meetingIds: string[]
}

export interface MeetingSummary {
  executive: string
  keyPoints: string[]
  topics: string[]
  risks: string[]
  blockers: string[]
  openQuestions: string[]
}

export interface Meeting {
  id: string
  title: string
  projectId: string
  date: string
  duration: string
  status: 'Ready' | 'Processing' | 'Needs review' | 'Uploaded'
  source: string
  participants: string[]
  summary: MeetingSummary
  decisions: string[]
  tasks: string[]
  segments: TranscriptSegment[]
  consentConfirmed: boolean
  fileType: 'Transcript' | 'Audio' | 'Video' | 'PDF' | 'Notes'
}

export interface Project {
  id: string
  name: string
  description: string
  leadId: string
  memberIds: string[]
  status: 'On track' | 'At risk' | 'Planning' | 'Complete'
  targetDate: string
  progress: number
  milestones: { id: string; title: string; date: string; status: 'Complete' | 'In progress' | 'Upcoming' | 'At risk' }[]
  risks: { id: string; title: string; severity: 'High' | 'Medium' | 'Low'; owner: string }[]
}

export interface Notification {
  id: string
  type: 'Deadline' | 'Overdue' | 'Approval' | 'Conflict' | 'Decision' | 'Reminder'
  title: string
  body: string
  time: string
  read: boolean
  href: string
}

export interface AuditEvent {
  id: string
  actor: string
  action: string
  resource: string
  detail: string
  time: string
  category: 'Approval' | 'Task' | 'Decision' | 'Integration' | 'Security' | 'Workspace'
  source: 'UI' | 'Agent' | 'Integration'
}

export interface Integration {
  id: string
  name: string
  category: string
  description: string
  state: 'Connected' | 'Not connected' | 'Requires authorization' | 'Sync error'
  permissions: string[]
  lastSync: string | null
  accent: string
  glyph: string
}

export interface Toast {
  id: string
  title: string
  description?: string
  tone?: 'success' | 'error' | 'info' | 'warning'
}

export interface AgentDef {
  id: string
  index: number
  name: string
  purpose: string
  input: string
  output: string
  status: 'Complete' | 'Active' | 'Idle'
}
