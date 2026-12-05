export type Role = 'customer' | 'administrator'
export type FeedbackStatus = 'Submitted' | 'Under Review' | 'In Progress' | 'Resolved' | 'Rejected'
export type IssueStatus = 'Open' | 'In Progress' | 'Under Review' | 'Resolved' | 'Closed'
export type IssuePriority = 'Low' | 'Medium' | 'High' | 'Urgent'
export type IssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical'
export type FeatureStatus = 'Under Review' | 'Planned' | 'In Progress' | 'Completed' | 'Rejected'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  status: 'Active' | 'Inactive'
  registeredAt: string
}

export interface Feedback {
  id: string
  customerId: string
  customerName: string
  title: string
  category: string
  description: string
  rating: number
  status: FeedbackStatus
  response?: string
  createdAt: string
}

export interface IssueHistory {
  status: IssueStatus
  date: string
}

export interface Issue {
  id: string
  customerId: string
  customerName: string
  title: string
  type: 'Bug' | 'Feature Request'
  description: string
  priority: IssuePriority
  severity: IssueSeverity
  status: IssueStatus
  assignee?: string
  createdAt: string
  updatedAt: string
  steps?: string
  expected?: string
  actual?: string
  browser?: string
  os?: string
  comments?: string[]
  history?: IssueHistory[]
}

export interface FeatureRequest {
  id: string
  customerId: string
  title: string
  description: string
  category: string
  status: FeatureStatus
  votes: number
  voted: boolean
  createdAt: string
  comments?: string[]
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  read: boolean
  createdAt: string
  type: 'feedback' | 'issue' | 'feature' | 'comment'
}
