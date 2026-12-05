import axios from 'axios'
import { axiosInstance } from './axiosInstance'
import type {
  Feedback,
  FeedbackStatus,
  FeatureRequest,
  FeatureStatus,
  Issue,
  IssueStatus,
  Notification,
  User,
} from '../types/models'

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data
    if (typeof body === 'object' && body !== null) {
      const message = 'message' in body ? body.message : 'detail' in body ? body.detail : undefined
      if (typeof message === 'string') return message
    }
    if (!error.response) return 'Could not reach the backend. Start the Spring Boot server and try again.'
    return `The request failed (${error.response.status}). Please try again.`
  }
  if (error instanceof Error) return error.message
  return 'An unexpected error occurred.'
}

export const cfitApi = {
  feedback: {
    create: (value: Pick<Feedback, 'title' | 'category' | 'description' | 'rating'>) =>
      axiosInstance.post<Feedback>('/feedback', value).then((response) => response.data),
    update: (id: string, value: Partial<Pick<Feedback, 'status' | 'response'>>) =>
      axiosInstance.patch<Feedback>(`/feedback/${encodeURIComponent(id)}`, value).then((response) => response.data),
  },
  issues: {
    create: (value: Pick<Issue, 'title' | 'type' | 'description' | 'priority' | 'severity'> &
      Partial<Pick<Issue, 'steps' | 'expected' | 'actual' | 'browser' | 'os'>>) =>
      axiosInstance.post<Issue>('/issues', value).then((response) => response.data),
    update: (id: string, value: Partial<Pick<Issue, 'status' | 'assignee'>>) =>
      axiosInstance.patch<Issue>(`/issues/${encodeURIComponent(id)}`, value).then((response) => response.data),
  },
  features: {
    create: (value: Pick<FeatureRequest, 'title' | 'description' | 'category'>) =>
      axiosInstance.post<FeatureRequest>('/features', value).then((response) => response.data),
    update: (id: string, value: Partial<Pick<FeatureRequest, 'status'>>) =>
      axiosInstance.patch<FeatureRequest>(`/features/${encodeURIComponent(id)}`, value).then((response) => response.data),
    toggleVote: (id: string) =>
      axiosInstance.post<FeatureRequest>(`/features/${encodeURIComponent(id)}/vote`).then((response) => response.data),
  },
  notifications: {
    markRead: (id: string) =>
      axiosInstance.post<Notification>(`/notifications/${encodeURIComponent(id)}/read`).then((response) => response.data),
    markAllRead: () => axiosInstance.post<void>('/notifications/read-all'),
  },
  users: {
    list: () => axiosInstance.get<User[]>('/users').then((response) => response.data),
    me: () => axiosInstance.get<User>('/users/me').then((response) => response.data),
    updateMe: (name: string) =>
      axiosInstance.patch<User>('/users/me', { name }).then((response) => response.data),
    update: (id: string, status: User['status']) =>
      axiosInstance.patch<User>(`/users/${encodeURIComponent(id)}`, { status }).then((response) => response.data),
  },
}

export type { FeedbackStatus, FeatureStatus, IssueStatus }
