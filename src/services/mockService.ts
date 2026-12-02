import { users, feedbackSeed, issueSeed, featureSeed, notificationSeed } from '../mock/seed';
import type { Feedback, FeatureRequest, Issue, Notification, User } from '../types/models';

const STORAGE_PREFIX = 'cfit_mock_';

function load<T>(name: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + name);
    if (!raw) return [...fallback];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as T[] : [...fallback];
  } catch {
    return [...fallback];
  }
}

function save<T>(name: string, data: T[]): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + name, JSON.stringify(data));
  } catch {
    // The app remains usable in memory when storage is unavailable.
  }
}

function nextNumericId(items: {id: string}[], prefix: string, base: number): string {
  const numbers = items.map(item => Number(item.id.replace(prefix, ''))).filter(Number.isFinite);
  const largest = numbers.length ? Math.max(...numbers) : base;
  return `${prefix}${Math.max(base + 1, largest + 1)}`;
}

export const mockService = {
  users: (): User[] => load<User>('users', users),
  updateUser: (id: string, patch: Partial<User>): void => {
    const data = load<User>('users', users);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return;
    data[index] = { ...data[index], ...patch };
    save('users', data);
  },

  feedback: (): Feedback[] => load<Feedback>('feedback', feedbackSeed),
  createFeedback: (value: Omit<Feedback, 'id' | 'status' | 'createdAt'>): Feedback => {
    const data = load<Feedback>('feedback', feedbackSeed);
    const item: Feedback = {
      ...value,
      id: nextNumericId(data, 'FB-', 1000),
      customerName: value.customerName,
      status: 'Submitted',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    save('feedback', [item, ...data]);
    return item;
  },
  updateFeedback: (id: string, patch: Partial<Feedback>): void => {
    const data = load<Feedback>('feedback', feedbackSeed);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return;
    data[index] = { ...data[index], ...patch };
    save('feedback', data);
  },

  issues: (): Issue[] => load<Issue>('issues', issueSeed),
  createIssue: (value: Omit<Issue, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'comments' | 'history'>): Issue => {
    const data = load<Issue>('issues', issueSeed);
    const date = new Date().toISOString().slice(0, 10);
    const item: Issue = {
      ...value,
      id: nextNumericId(data, 'ISS-', 1000),
      status: 'Open',
      createdAt: date,
      updatedAt: date,
      comments: [],
      history: [{ status: 'Open', date }],
    };
    save('issues', [item, ...data]);
    return item;
  },
  updateIssue: (id: string, patch: Partial<Issue>): void => {
    const data = load<Issue>('issues', issueSeed);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return;
    data[index] = { ...data[index], ...patch, updatedAt: new Date().toISOString().slice(0, 10) };
    save('issues', data);
  },

  features: (): FeatureRequest[] => load<FeatureRequest>('features', featureSeed),
  createFeature: (value: Omit<FeatureRequest, 'id' | 'votes' | 'voted' | 'status' | 'createdAt' | 'comments'>): FeatureRequest => {
    const data = load<FeatureRequest>('features', featureSeed);
    const item: FeatureRequest = {
      ...value,
      id: nextNumericId(data, 'FR-', 2000),
      votes: 1,
      voted: false,
      status: 'Under Review',
      createdAt: new Date().toISOString().slice(0, 10),
      comments: [],
    };
    save('features', [item, ...data]);
    return item;
  },
  updateFeature: (id: string, patch: Partial<FeatureRequest>): void => {
    const data = load<FeatureRequest>('features', featureSeed);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return;
    data[index] = { ...data[index], ...patch };
    save('features', data);
  },
  toggleVote: (id: string): FeatureRequest | undefined => {
    const data = load<FeatureRequest>('features', featureSeed);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return undefined;
    const current = data[index];
    data[index] = { ...current, voted: !current.voted, votes: current.votes + (current.voted ? -1 : 1) };
    save('features', data);
    return data[index];
  },

  notifications: (): Notification[] => load<Notification>('notifications', notificationSeed),
  markRead: (id: string): void => {
    const data = load<Notification>('notifications', notificationSeed);
    const index = data.findIndex(item => item.id === id);
    if (index === -1) return;
    data[index] = { ...data[index], read: true };
    save('notifications', data);
  },
  markAllRead: (): void => {
    save('notifications', load<Notification>('notifications', notificationSeed).map(item => ({ ...item, read: true })));
  },
};