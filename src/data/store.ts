export type EmployeeStatus = 'active' | 'archived';
export type DocumentStatus = 'missing' | 'received' | 'verified' | 'expired';

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  location: string;
  startDate: string;
  status: EmployeeStatus;
  notes: string;
}

export interface OnboardingTask {
  id: string;
  employeeId: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface DocumentItem {
  id: string;
  employeeId: string;
  name: string;
  status: DocumentStatus;
  expiryDate: string;
}

export interface WorkspaceData {
  schemaVersion: 1;
  employees: Employee[];
  onboardingTasks: OnboardingTask[];
  documents: DocumentItem[];
}

export const STORAGE_KEY = 'peopleops-kit:data';
export const MY_WORKSPACE_KEY = 'peopleops-kit:my-workspace';
export const SAMPLE_WORKSPACE_KEY = 'peopleops-kit:sample-workspace';
export const WORKSPACE_MODE_KEY = 'peopleops-kit:workspace-mode';
export const WORKSPACE_LOAD_ERROR_KEY = 'peopleops-kit:load-error';

export type WorkspaceMode = 'my' | 'sample';

export const emptyWorkspace = (): WorkspaceData => ({
  schemaVersion: 1,
  employees: [],
  onboardingTasks: [],
  documents: [],
});

export const sampleData = (): WorkspaceData => ({
  schemaVersion: 1,
  employees: [
    { id: 'emp-001', name: 'Maya Chen', email: 'maya.chen@example.com', role: 'Operations Analyst', department: 'Operations', location: 'Singapore', startDate: '2026-01-12', status: 'active', notes: 'Fictional sample employee.' },
    { id: 'emp-002', name: 'Theo Martins', email: 'theo.martins@example.com', role: 'Customer Success Lead', department: 'Customer Success', location: 'Lisbon', startDate: '2026-02-02', status: 'active', notes: '' },
    { id: 'emp-003', name: 'Aisha Rahman', email: 'aisha.rahman@example.com', role: 'Finance Associate', department: 'Finance', location: 'Kuala Lumpur', startDate: '2025-09-15', status: 'active', notes: '' },
  ],
  onboardingTasks: [
    { id: 'task-001', employeeId: 'emp-001', title: 'Manager welcome conversation', dueDate: '2026-01-14', completed: true },
    { id: 'task-002', employeeId: 'emp-001', title: 'Complete workspace setup', dueDate: '2026-12-29', completed: false },
    { id: 'task-003', employeeId: 'emp-002', title: 'Review probation goals', dueDate: '2026-12-30', completed: false },
    { id: 'task-004', employeeId: 'emp-003', title: 'Return signed handbook', dueDate: '2026-12-27', completed: true },
  ],
  documents: [
    { id: 'doc-001', employeeId: 'emp-001', name: 'Employment agreement', status: 'verified', expiryDate: '' },
    { id: 'doc-002', employeeId: 'emp-001', name: 'Right to work evidence', status: 'missing', expiryDate: '' },
    { id: 'doc-003', employeeId: 'emp-002', name: 'Passport copy', status: 'received', expiryDate: '2027-06-30' },
    { id: 'doc-004', employeeId: 'emp-003', name: 'Emergency contact form', status: 'expired', expiryDate: '2026-11-30' },
  ],
});

export function loadWorkspace(): WorkspaceData {
  try {
    let mode = localStorage.getItem(WORKSPACE_MODE_KEY) as WorkspaceMode | null;
    if (mode !== 'my' && mode !== 'sample') {
      const legacy = localStorage.getItem(STORAGE_KEY);
      if (legacy) {
        mode = 'my';
        localStorage.setItem(MY_WORKSPACE_KEY, legacy);
      } else {
        mode = 'sample';
      }
      localStorage.setItem(WORKSPACE_MODE_KEY, mode);
    }
    const key = mode === 'my' ? MY_WORKSPACE_KEY : SAMPLE_WORKSPACE_KEY;
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = mode === 'sample' ? sampleData() : emptyWorkspace();
      localStorage.setItem(key, JSON.stringify(initial));
      localStorage.removeItem(WORKSPACE_LOAD_ERROR_KEY);
      return initial;
    }
    const validated = validateWorkspace(JSON.parse(raw));
    localStorage.removeItem(WORKSPACE_LOAD_ERROR_KEY);
    return validated;
  } catch {
    localStorage.setItem(WORKSPACE_LOAD_ERROR_KEY, '1');
    const mode = localStorage.getItem(WORKSPACE_MODE_KEY);
    return mode === 'my' ? emptyWorkspace() : sampleData();
  }
}

export function saveWorkspace(data: WorkspaceData): boolean {
  try {
    const mode = localStorage.getItem(WORKSPACE_MODE_KEY) === 'my' ? 'my' : 'sample';
    const key = mode === 'my' ? MY_WORKSPACE_KEY : SAMPLE_WORKSPACE_KEY;
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function switchWorkspace(mode: WorkspaceMode): WorkspaceData {
  localStorage.setItem(WORKSPACE_MODE_KEY, mode);
  const key = mode === 'my' ? MY_WORKSPACE_KEY : SAMPLE_WORKSPACE_KEY;
  const raw = localStorage.getItem(key);
  if (!raw) {
    const initial = mode === 'sample' ? sampleData() : emptyWorkspace();
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  try {
    return validateWorkspace(JSON.parse(raw));
  } catch {
    localStorage.setItem(WORKSPACE_LOAD_ERROR_KEY, '1');
    return mode === 'my' ? emptyWorkspace() : sampleData();
  }
}

export function resetSampleWorkspace(): WorkspaceData {
  const initial = sampleData();
  localStorage.setItem(SAMPLE_WORKSPACE_KEY, JSON.stringify(initial));
  return initial;
}

export function validateWorkspace(value: unknown): WorkspaceData {
  if (!value || typeof value !== 'object') throw new Error('Backup is not a valid JSON object.');
  const data = value as Partial<WorkspaceData>;
  if (data.schemaVersion !== 1) throw new Error('This backup uses an unsupported schema version.');
  if (!Array.isArray(data.employees) || !Array.isArray(data.onboardingTasks) || !Array.isArray(data.documents)) {
    throw new Error('Backup is missing one or more required data lists.');
  }
  const employeeIds = new Set<string>();
  if (data.employees.length > 10000) throw new Error('Backup contains too many employee records.');
  for (const employee of data.employees) {
    if (!employee || typeof employee.id !== 'string' || typeof employee.name !== 'string' || typeof employee.email !== 'string' ||
      typeof employee.role !== 'string' || typeof employee.department !== 'string' || typeof employee.location !== 'string' ||
      typeof employee.startDate !== 'string' || typeof employee.notes !== 'string' ||
      (employee.status !== 'active' && employee.status !== 'archived')) {
      throw new Error('A backup employee record is invalid.');
    }
    if (employeeIds.has(employee.id)) throw new Error('Backup contains duplicate employee IDs.');
    if (!employee.id || !employee.name || !isValidDate(employee.startDate, true) || !isValidEmail(employee.email)) {
      throw new Error('A backup employee record has invalid required fields.');
    }
    employeeIds.add(employee.id);
  }
  const taskIds = new Set<string>();
  if (data.onboardingTasks.length > 100000) throw new Error('Backup contains too many onboarding tasks.');
  for (const task of data.onboardingTasks) {
    if (!task || typeof task.id !== 'string' || typeof task.employeeId !== 'string' || typeof task.title !== 'string' ||
      typeof task.dueDate !== 'string' || typeof task.completed !== 'boolean' || !employeeIds.has(task.employeeId)) {
      throw new Error('A backup onboarding task is invalid.');
    }
    if (!task.id || !task.title || !isValidDate(task.dueDate, false)) throw new Error('A backup onboarding task has invalid fields.');
    if (taskIds.has(task.id)) throw new Error('Backup contains duplicate onboarding task IDs.');
    taskIds.add(task.id);
  }
  const documentIds = new Set<string>();
  if (data.documents.length > 100000) throw new Error('Backup contains too many document records.');
  for (const document of data.documents) {
    if (!document || typeof document.id !== 'string' || typeof document.employeeId !== 'string' || typeof document.name !== 'string' ||
      typeof document.expiryDate !== 'string' || !['missing', 'received', 'verified', 'expired'].includes(document.status) ||
      !employeeIds.has(document.employeeId)) {
      throw new Error('A backup document record is invalid.');
    }
    if (!document.id || !document.name || !isValidDate(document.expiryDate, false)) throw new Error('A backup document record has invalid fields.');
    if (documentIds.has(document.id)) throw new Error('Backup contains duplicate document IDs.');
    documentIds.add(document.id);
  }
  return data as WorkspaceData;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidDate(value: string, required: boolean): boolean {
  if (!value) return !required;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
