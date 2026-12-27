import { loadWorkspace, saveWorkspace, validateWorkspace, switchWorkspace, resetSampleWorkspace, WORKSPACE_LOAD_ERROR_KEY } from '../data/store';
import type { Employee, DocumentItem, DocumentStatus, WorkspaceData } from '../data/store';

const $ = <T extends HTMLElement>(selector: string): T | null => document.querySelector<T>(selector);
const $$ = <T extends HTMLElement>(selector: string): T[] => Array.from(document.querySelectorAll<T>(selector));

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[character] ?? character);
}

function formatDate(value: string): string {
  if (!value) return 'Not set';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return 'Not set';
  return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function toast(message: string): void {
  const region = $('#toastRegion');
  if (!region) return;
  const item = document.createElement('div');
  item.className = 'toast';
  item.textContent = message;
  region.append(item);
  window.setTimeout(() => item.remove(), 4200);
}

function confirmAction(title: string, message: string, label = 'Confirm'): Promise<boolean> {
  const dialog = $<HTMLDialogElement>('#confirmDialog');
  if (!dialog) return Promise.resolve(false);
  const titleNode = $('#confirmTitle');
  const messageNode = $('#confirmMessage');
  const action = $<HTMLButtonElement>('#confirmAction');
  if (titleNode) titleNode.textContent = title;
  if (messageNode) messageNode.textContent = message;
  if (action) action.textContent = label;
  dialog.returnValue = '';
  dialog.showModal();
  return new Promise((resolve) => {
    const handler = () => {
      dialog.removeEventListener('close', handler);
      resolve(dialog.returnValue === 'confirm');
    };
    dialog.addEventListener('close', handler);
  });
}

let data: WorkspaceData = loadWorkspace();

function persist(): void {
  if (!saveWorkspace(data)) toast('Could not save: browser storage is unavailable or full.');
}

function getEmployee(id: string): Employee | undefined {
  return data.employees.find((employee) => employee.id === id);
}

function isOverdue(date: string): boolean {
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${date}T00:00:00`).getTime() < today.getTime();
}

function effectiveDocumentStatus(document: DocumentItem): DocumentStatus {
  if (document.expiryDate && isOverdue(document.expiryDate)) return 'expired';
  return document.status;
}

function initNavigation(): void {
  const button = $('.menu-button');
  button?.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    document.body.classList.toggle('nav-open', !expanded);
  });
  $$('.nav-item').forEach((link) => link.addEventListener('click', () => document.body.classList.remove('nav-open')));
}

function renderDashboard(): void {
  const active = data.employees.filter((employee) => employee.status === 'active');
  const openTasks = data.onboardingTasks.filter((task) => !task.completed);
  const missingDocuments = data.documents.filter((document) => effectiveDocumentStatus(document) === 'missing');
  const expiredDocuments = data.documents.filter((document) => effectiveDocumentStatus(document) === 'expired');

  const stats = [
    ['Active people', String(active.length), '/employees/'],
    ['Open onboarding tasks', String(openTasks.length), '/onboarding/'],
    ['Missing documents', String(missingDocuments.length), '/documents/'],
    ['Expired documents', String(expiredDocuments.length), '/documents/'],
  ];
  const statsNode = $('#dashboardStats');
  if (statsNode) {
    statsNode.innerHTML = stats.map(([label, value, href]) =>
      `<a class="stat-card" href="${href}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong><small>View details</small></a>`
    ).join('');
  }

  const attentionNode = $('#attentionList');
  if (attentionNode) {
    const rows: string[] = active.map((employee) => {
      const personTasks = openTasks.filter((task) => task.employeeId === employee.id);
      const personDocuments = data.documents.filter((document) => document.employeeId === employee.id &&
        (effectiveDocumentStatus(document) === 'missing' || effectiveDocumentStatus(document) === 'expired'));
      if (!personTasks.length && !personDocuments.length) return '';
      const overdueCount = personTasks.filter((task) => isOverdue(task.dueDate)).length;
      const issues = [
        personTasks.length ? `${personTasks.length} open task${personTasks.length === 1 ? '' : 's'}` : '',
        personDocuments.length ? `${personDocuments.length} document issue${personDocuments.length === 1 ? '' : 's'}` : '',
        overdueCount ? `${overdueCount} overdue` : '',
      ].filter(Boolean).join(' · ');
      return `<a class="attention-row" href="/employees/"><div class="avatar">${escapeHtml(employee.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase())}</div><div><strong>${escapeHtml(employee.name)}</strong><span>${escapeHtml(employee.role)}</span></div><div class="attention-meta">${escapeHtml(issues)}${overdueCount ? '<b>Needs review</b>' : ''}</div></a>`;
    }).filter(Boolean);
    attentionNode.innerHTML = rows.length ? rows.join('') : '<div class="empty-state"><strong>No people need attention</strong><p>Open tasks and document issues will appear here.</p></div>';
  }

  const upcomingNode = $('#upcomingList');
  if (upcomingNode) {
    const items = data.onboardingTasks
      .filter((task) => !task.completed && task.dueDate)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 6);
    upcomingNode.innerHTML = items.length ? items.map((task) => {
      const employee = getEmployee(task.employeeId);
      return `<a class="upcoming-row" href="/onboarding/"><time datetime="${escapeHtml(task.dueDate)}">${escapeHtml(formatDate(task.dueDate))}</time><div><strong>${escapeHtml(task.title)}</strong><span>${escapeHtml(employee?.name ?? 'Unknown employee')}</span></div>${isOverdue(task.dueDate) ? '<b class="status overdue">Overdue</b>' : ''}</a>`;
    }).join('') : '<div class="empty-state"><strong>No upcoming tasks</strong><p>Completed and scheduled work will appear here.</p></div>';
  }
}

function renderEmployees(): void {
  const table = $('#employeeTable');
  if (!table) return;
  const search = ($<HTMLInputElement>('#employeeSearch')?.value ?? '').trim().toLowerCase();
  const filter = $<HTMLSelectElement>('#employeeFilter')?.value ?? 'active';
  const employees = data.employees.filter((employee) =>
    (filter === 'all' || employee.status === filter) &&
    (!search || [employee.name, employee.role, employee.department, employee.location].join(' ').toLowerCase().includes(search))
  );
  table.innerHTML = employees.length ? employees.map((employee) => `
    <tr>
      <td><button class="employee-name" type="button" data-detail="${escapeHtml(employee.id)}"><strong>${escapeHtml(employee.name)}</strong><span>${escapeHtml(employee.email)}</span></button></td>
      <td>${escapeHtml(employee.role)}</td><td>${escapeHtml(employee.department)}</td>
      <td><span class="status ${employee.status}">${employee.status === 'active' ? 'Active' : 'Archived'}</span></td>
      <td><div class="row-actions"><button class="text-button" type="button" data-edit="${escapeHtml(employee.id)}">Edit</button><button class="text-button ${employee.status === 'active' ? 'danger-text' : ''}" type="button" data-archive="${escapeHtml(employee.id)}">${employee.status === 'active' ? 'Archive' : 'Restore'}</button></div></td>
    </tr>`).join('') : '<tr><td colspan="5"><div class="empty-state"><strong>No employees found</strong><p>Adjust your search or add an employee.</p></div></td></tr>';

  $$('[data-edit]').forEach((button) => button.addEventListener('click', () => openEmployee(button.getAttribute('data-edit') ?? '')));
  $$('[data-detail]').forEach((button) => button.addEventListener('click', () => openEmployeeDetail(button.getAttribute('data-detail') ?? '')));
  $$('[data-archive]').forEach((button) => button.addEventListener('click', async () => {
    const employee = getEmployee(button.getAttribute('data-archive') ?? '');
    if (!employee) return;
    const archiving = employee.status === 'active';
    const confirmed = await confirmAction(archiving ? 'Archive employee?' : 'Restore employee?', `${employee.name} will be marked ${archiving ? 'archived' : 'active'}.`, archiving ? 'Archive employee' : 'Restore employee');
    if (!confirmed) return;
    employee.status = archiving ? 'archived' : 'active';
    persist();
    renderEmployees();
    toast(archiving ? 'Employee archived.' : 'Employee restored.');
  }));
}

function openEmployee(id = ''): void {
  const dialog = $<HTMLDialogElement>('#employeeDialog');
  if (!dialog) return;
  const employee = id ? getEmployee(id) : undefined;
  ($<HTMLInputElement>('#employeeId') as HTMLInputElement).value = employee?.id ?? '';
  ($<HTMLInputElement>('#employeeName') as HTMLInputElement).value = employee?.name ?? '';
  ($<HTMLInputElement>('#employeeEmail') as HTMLInputElement).value = employee?.email ?? '';
  ($<HTMLInputElement>('#employeeRole') as HTMLInputElement).value = employee?.role ?? '';
  ($<HTMLInputElement>('#employeeDepartment') as HTMLInputElement).value = employee?.department ?? '';
  ($<HTMLInputElement>('#employeeLocation') as HTMLInputElement).value = employee?.location ?? '';
  ($<HTMLInputElement>('#employeeStart') as HTMLInputElement).value = employee?.startDate ?? '';
  ($<HTMLTextAreaElement>('#employeeNotes') as HTMLTextAreaElement).value = employee?.notes ?? '';
  const title = $('#employeeDialogTitle');
  if (title) title.textContent = employee ? 'Edit employee' : 'Add employee';
  const error = $('#employeeFormError');
  if (error) error.textContent = '';
  dialog.showModal();
}

function openEmployeeDetail(id: string): void {
  const employee = getEmployee(id);
  const dialog = $<HTMLDialogElement>('#employeeDetailDialog');
  if (!employee || !dialog) return;
  const name = $('#detailName');
  if (name) name.textContent = employee.name;
  const detail = $('#employeeDetails');
  if (detail) {
    const tasks = data.onboardingTasks.filter((task) => task.employeeId === id);
    const complete = tasks.filter((task) => task.completed).length;
    const documents = data.documents.filter((document) => document.employeeId === id);
    detail.innerHTML = `
      <div class="detail-grid">
        <div><span>Role</span><strong>${escapeHtml(employee.role)}</strong></div><div><span>Department</span><strong>${escapeHtml(employee.department)}</strong></div>
        <div><span>Location</span><strong>${escapeHtml(employee.location || 'Not set')}</strong></div><div><span>Start date</span><strong>${escapeHtml(formatDate(employee.startDate))}</strong></div>
        <div><span>Email</span><strong>${escapeHtml(employee.email)}</strong></div><div><span>Status</span><strong>${employee.status === 'active' ? 'Active' : 'Archived'}</strong></div>
      </div>
      ${employee.notes ? `<div class="detail-notes"><span>Notes</span><p>${escapeHtml(employee.notes)}</p></div>` : ''}
      <div class="detail-summary"><div><span>Onboarding</span><strong>${complete}/${tasks.length} complete</strong></div><div><span>Documents</span><strong>${documents.filter((document) => document.status === 'verified').length}/${documents.length} verified</strong></div></div>
      <div class="dialog-actions"><button class="button secondary" type="button" id="detailEdit">Edit employee</button><button class="button primary" type="button" data-close-detail>Close</button></div>`;
  }
  dialog.showModal();
  $('#detailEdit')?.addEventListener('click', () => { dialog.close(); openEmployee(id); });
  $$('[data-close-detail]').forEach((button) => button.addEventListener('click', () => dialog.close()));
}

function initEmployees(): void {
  if (!$('#employeeTable')) return;
  renderEmployees();
  $('#employeeSearch')?.addEventListener('input', renderEmployees);
  $('#employeeFilter')?.addEventListener('change', renderEmployees);
  $('[data-action="open-employee"]')?.addEventListener('click', () => openEmployee());
  $$('[data-close-dialog]').forEach((button) => button.addEventListener('click', () => $<HTMLDialogElement>('#employeeDialog')?.close()));
  $('#employeeForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = ($<HTMLInputElement>('#employeeId') as HTMLInputElement).value;
    const name = ($<HTMLInputElement>('#employeeName') as HTMLInputElement).value.trim();
    const email = ($<HTMLInputElement>('#employeeEmail') as HTMLInputElement).value.trim();
    const role = ($<HTMLInputElement>('#employeeRole') as HTMLInputElement).value.trim();
    const department = ($<HTMLInputElement>('#employeeDepartment') as HTMLInputElement).value.trim();
    const location = ($<HTMLInputElement>('#employeeLocation') as HTMLInputElement).value.trim();
    const startDate = ($<HTMLInputElement>('#employeeStart') as HTMLInputElement).value;
    const notes = ($<HTMLTextAreaElement>('#employeeNotes') as HTMLTextAreaElement).value.trim();
    const error = $('#employeeFormError');
    if (!name || !email || !role || !department || !startDate) {
      if (error) error.textContent = 'Complete all required fields.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (error) error.textContent = 'Enter a valid work email address.';
      return;
    }
    if (id) {
      const employee = getEmployee(id);
      if (employee) Object.assign(employee, { name, email, role, department, location, startDate, notes });
    } else {
      data.employees.push({ id: uid('emp'), name, email, role, department, location, startDate, notes, status: 'active' });
    }
    persist();
    $<HTMLDialogElement>('#employeeDialog')?.close();
    renderEmployees();
    toast(id ? 'Employee updated.' : 'Employee added.');
  });
}

function populateEmployeeSelects(): void {
  const active = data.employees.filter((employee) => employee.status === 'active');
  const onboarding = $<HTMLSelectElement>('#onboardingEmployee');
  if (onboarding) onboarding.innerHTML = '<option value="all">All active employees</option>' + active.map((employee) => `<option value="${employee.id}">${escapeHtml(employee.name)}</option>`).join('');
  const task = $<HTMLSelectElement>('#taskEmployee');
  if (task) task.innerHTML = active.map((employee) => `<option value="${employee.id}">${escapeHtml(employee.name)}</option>`).join('');
  const documentEmployee = $<HTMLSelectElement>('#documentEmployee');
  const documentFilter = $<HTMLSelectElement>('#documentEmployeeFilter');
  if (documentEmployee) documentEmployee.innerHTML = active.map((employee) => `<option value="${employee.id}">${escapeHtml(employee.name)}</option>`).join('');
  if (documentFilter) documentFilter.innerHTML = '<option value="all">All employees</option>' + data.employees.map((employee) => `<option value="${employee.id}">${escapeHtml(employee.name)}</option>`).join('');
}

function renderOnboarding(): void {
  const grid = $('#onboardingGrid');
  if (!grid) return;
  const selected = $<HTMLSelectElement>('#onboardingEmployee')?.value ?? 'all';
  populateEmployeeSelects();
  const onboardingSelect = $<HTMLSelectElement>('#onboardingEmployee');
  if (onboardingSelect) onboardingSelect.value = selected;
  const employees = data.employees.filter((employee) => employee.status === 'active' && (selected === 'all' || employee.id === selected));
  grid.innerHTML = employees.length ? employees.map((employee) => {
    const tasks = data.onboardingTasks.filter((task) => task.employeeId === employee.id);
    const completed = tasks.filter((task) => task.completed).length;
    const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
    return `<article class="onboarding-card"><div class="card-heading"><div class="avatar">${escapeHtml(employee.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase())}</div><div><h2>${escapeHtml(employee.name)}</h2><span>${escapeHtml(employee.role)}</span></div><strong>${progress}%</strong></div>
      <div class="progress-track"><span style="width:${progress}%"></span></div>
      <div class="task-list">${tasks.length ? tasks.map((task) => `
        <div class="task-row ${task.completed ? 'completed' : ''}">
          <input type="checkbox" data-task="${escapeHtml(task.id)}" aria-label="Complete ${escapeHtml(task.title)}" ${task.completed ? 'checked' : ''} />
          <span><strong>${escapeHtml(task.title)}</strong><small>Due ${escapeHtml(formatDate(task.dueDate))}${isOverdue(task.dueDate) && !task.completed ? ' · Overdue' : ''}</small></span>
          <button class="text-button" type="button" data-edit-task="${escapeHtml(task.id)}">Edit</button>
          <button class="icon-button small" type="button" data-remove-task="${escapeHtml(task.id)}" aria-label="Delete task">×</button>
        </div>`).join('') : '<div class="empty-state compact"><strong>No tasks yet</strong></div>'}</div></article>`;
  }).join('') : '<div class="empty-state"><strong>No active employees</strong><p>Add or restore an employee to start onboarding.</p></div>';
  $$('[data-edit-task]').forEach((button) => button.addEventListener('click', (event) => {
    event.preventDefault();
    const task = data.onboardingTasks.find((item) => item.id === button.getAttribute('data-edit-task'));
    if (!task) return;
    ($<HTMLInputElement>('#taskId') as HTMLInputElement).value = task.id;
    ($<HTMLSelectElement>('#taskEmployee') as HTMLSelectElement).value = task.employeeId;
    ($<HTMLInputElement>('#taskTitle') as HTMLInputElement).value = task.title;
    ($<HTMLInputElement>('#taskDue') as HTMLInputElement).value = task.dueDate;
    const title = $('#taskDialogTitle');
    if (title) title.textContent = 'Edit task';
    const submit = $<HTMLButtonElement>('#taskForm button[type="submit"]');
    if (submit) submit.textContent = 'Save task';
    $<HTMLDialogElement>('#taskDialog')?.showModal();
  }));
  $$('[data-task]').forEach((checkbox) => checkbox.addEventListener('change', () => {
    const task = data.onboardingTasks.find((item) => item.id === checkbox.getAttribute('data-task'));
    if (task) { task.completed = (checkbox as HTMLInputElement).checked; persist(); renderOnboarding(); toast(task.completed ? 'Task completed.' : 'Task reopened.'); }
  }));
  $$('[data-remove-task]').forEach((button) => button.addEventListener('click', async (event) => {
    event.preventDefault();
    const task = data.onboardingTasks.find((item) => item.id === button.getAttribute('data-remove-task'));
    if (!task) return;
    if (await confirmAction('Delete onboarding task?', `“${task.title}” will be permanently removed.`, 'Delete task')) {
      data.onboardingTasks = data.onboardingTasks.filter((item) => item.id !== task.id); persist(); renderOnboarding(); toast('Task deleted.');
    }
  }));
}

function initOnboarding(): void {
  if (!$('#onboardingGrid')) return;
  renderOnboarding();
  $('#onboardingEmployee')?.addEventListener('change', renderOnboarding);
  $('[data-action="open-task"]')?.addEventListener('click', () => {
    ($<HTMLInputElement>('#taskId') as HTMLInputElement).value = '';
    ( $<HTMLFormElement>('#taskForm') as HTMLFormElement).reset();
    const title = $('#taskDialogTitle');
    if (title) title.textContent = 'Add task';
    const submit = $<HTMLButtonElement>('#taskForm button[type="submit"]');
    if (submit) submit.textContent = 'Add task';
    $<HTMLDialogElement>('#taskDialog')?.showModal();
  });
  $$('[data-close-task]').forEach((button) => button.addEventListener('click', () => $<HTMLDialogElement>('#taskDialog')?.close()));
  $('#taskForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = ($<HTMLInputElement>('#taskId') as HTMLInputElement).value;
    const employeeId = $<HTMLSelectElement>('#taskEmployee')?.value ?? '';
    const title = ($<HTMLInputElement>('#taskTitle') as HTMLInputElement).value.trim();
    const dueDate = ($<HTMLInputElement>('#taskDue') as HTMLInputElement).value;
    const error = $('#taskFormError');
    if (!employeeId || !title || !dueDate) { if (error) error.textContent = 'Select an employee and complete the task fields.'; return; }
    if (id) {
      const task = data.onboardingTasks.find((item) => item.id === id);
      if (task) Object.assign(task, { employeeId, title, dueDate });
    } else {
      data.onboardingTasks.push({ id: uid('task'), employeeId, title, dueDate, completed: false });
    }
    persist(); $<HTMLDialogElement>('#taskDialog')?.close(); (event.target as HTMLFormElement).reset(); renderOnboarding(); toast('Task added.');
  });
}

function renderDocuments(): void {
  const table = $('#documentTable');
  if (!table) return;
  const status = $<HTMLSelectElement>('#documentStatusFilter')?.value ?? 'all';
  const employeeId = $<HTMLSelectElement>('#documentEmployeeFilter')?.value ?? 'all';
  populateEmployeeSelects();
  const documentFilter = $<HTMLSelectElement>('#documentEmployeeFilter');
  if (documentFilter) documentFilter.value = employeeId;
  const documents = data.documents.filter((document) =>
    (status === 'all' || document.status === status) && (employeeId === 'all' || document.employeeId === employeeId)
  );
  table.innerHTML = documents.length ? documents.map((document) => {
    const employee = getEmployee(document.employeeId);
    const effectiveStatus = effectiveDocumentStatus(document);
    return `<tr><td><strong>${escapeHtml(document.name)}</strong></td><td>${escapeHtml(employee?.name ?? 'Unknown employee')}</td>
      <td><select class="status-select" data-document-status="${escapeHtml(document.id)}" aria-label="Status for ${escapeHtml(document.name)}">
        ${(['missing', 'received', 'verified', 'expired'] as DocumentStatus[]).map((item) => `<option value="${item}" ${effectiveStatus === item ? 'selected' : ''}>${item[0].toUpperCase() + item.slice(1)}</option>`).join('')}
      </select></td><td>${escapeHtml(formatDate(document.expiryDate))}</td>
      <td><div class="row-actions"><button class="text-button" type="button" data-edit-document="${escapeHtml(document.id)}">Edit</button><button class="text-button danger-text" type="button" data-remove-document="${escapeHtml(document.id)}">Delete</button></div></td></tr>`;
  }).join('') : '<tr><td colspan="5"><div class="empty-state"><strong>No documents found</strong><p>Adjust filters or add a document.</p></div></td></tr>';
  $$('[data-edit-document]').forEach((button) => button.addEventListener('click', () => {
    const document = data.documents.find((item) => item.id === button.getAttribute('data-edit-document'));
    if (!document) return;
    ($<HTMLInputElement>('#documentId') as HTMLInputElement).value = document.id;
    ($<HTMLSelectElement>('#documentEmployee') as HTMLSelectElement).value = document.employeeId;
    ($<HTMLInputElement>('#documentName') as HTMLInputElement).value = document.name;
    ($<HTMLSelectElement>('#documentStatus') as HTMLSelectElement).value = effectiveDocumentStatus(document);
    ($<HTMLInputElement>('#documentExpiry') as HTMLInputElement).value = document.expiryDate;
    const title = $('#documentDialogTitle');
    if (title) title.textContent = 'Edit document';
    const submit = $<HTMLButtonElement>('#documentForm button[type="submit"]');
    if (submit) submit.textContent = 'Save document';
    $<HTMLDialogElement>('#documentDialog')?.showModal();
  }));
  $$('[data-document-status]').forEach((select) => select.addEventListener('change', () => {
    const document = data.documents.find((item) => item.id === select.getAttribute('data-document-status'));
    if (document) { document.status = (select as HTMLSelectElement).value as DocumentStatus; persist(); renderDocuments(); toast('Document status updated.'); }
  }));
  $$('[data-remove-document]').forEach((button) => button.addEventListener('click', async () => {
    const document = data.documents.find((item) => item.id === button.getAttribute('data-remove-document'));
    if (document && await confirmAction('Delete document record?', `“${document.name}” will be permanently removed.`, 'Delete document')) {
      data.documents = data.documents.filter((item) => item.id !== document.id); persist(); renderDocuments(); toast('Document deleted.');
    }
  }));
}

function initDocuments(): void {
  if (!$('#documentTable')) return;
  renderDocuments();
  $('#documentStatusFilter')?.addEventListener('change', renderDocuments);
  $('#documentEmployeeFilter')?.addEventListener('change', renderDocuments);
  $('[data-action="open-document"]')?.addEventListener('click', () => {
    ($<HTMLInputElement>('#documentId') as HTMLInputElement).value = '';
    ($<HTMLFormElement>('#documentForm') as HTMLFormElement).reset();
    const title = $('#documentDialogTitle');
    if (title) title.textContent = 'Add document';
    const submit = $<HTMLButtonElement>('#documentForm button[type="submit"]');
    if (submit) submit.textContent = 'Add document';
    $<HTMLDialogElement>('#documentDialog')?.showModal();
  });
  $$('[data-close-document]').forEach((button) => button.addEventListener('click', () => $<HTMLDialogElement>('#documentDialog')?.close()));
  $('#documentForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = ($<HTMLInputElement>('#documentId') as HTMLInputElement).value;
    const employeeId = $<HTMLSelectElement>('#documentEmployee')?.value ?? '';
    const name = ($<HTMLInputElement>('#documentName') as HTMLInputElement).value.trim();
    const status = $<HTMLSelectElement>('#documentStatus')?.value as DocumentStatus;
    const expiryDate = ($<HTMLInputElement>('#documentExpiry') as HTMLInputElement).value;
    const error = $('#documentFormError');
    if (!employeeId || !name) { if (error) error.textContent = 'Select an employee and enter a document name.'; return; }
    if (id) {
      const document = data.documents.find((item) => item.id === id);
      if (document) Object.assign(document, { employeeId, name, status, expiryDate });
    } else {
      data.documents.push({ id: uid('doc'), employeeId, name, status, expiryDate });
    }
    persist(); $<HTMLDialogElement>('#documentDialog')?.close(); (event.target as HTMLFormElement).reset(); renderDocuments(); toast('Document added.');
  });
}

function initWorkspace(): void {
  const backup = $('#backupButton');
  backup?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `peopleops-kit-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Backup download started.');
  });
  const restore = $<HTMLInputElement>('#restoreInput');
  restore?.addEventListener('change', async () => {
    const file = restore.files?.[0];
    if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('Backup is too large. Maximum size is 5 MB.');
      const parsed = JSON.parse(await file.text()) as unknown;
      const validated = validateWorkspace(parsed);
      if (!await confirmAction('Restore this backup?', 'This replaces all current employees, tasks, and documents in this browser.')) return;
      data = validated; persist(); toast('Backup restored.');
    } catch (error) {
      toast(error instanceof Error ? error.message : 'The backup could not be restored.');
    } finally {
      restore.value = '';
    }
  });
  $('#resetButton')?.addEventListener('click', async () => {
    if (await confirmAction('Reset the Sample Workspace?', 'This permanently replaces the separate fictional sample records.', 'Reset workspace')) {
      data = resetSampleWorkspace();
      const mode = localStorage.getItem('peopleops-kit:workspace-mode');
      if (mode === 'sample') persist();
      toast('Sample workspace restored.');
    }
  });
  $('#useMyWorkspace')?.addEventListener('click', () => {
    data = switchWorkspace('my');
    toast('My Workspace loaded.');
    window.setTimeout(() => window.location.reload(), 150);
  });
  $('#useSampleWorkspace')?.addEventListener('click', () => {
    data = switchWorkspace('sample');
    toast('Sample Workspace loaded.');
    window.setTimeout(() => window.location.reload(), 150);
  });
}

initNavigation();
if (localStorage.getItem(WORKSPACE_LOAD_ERROR_KEY)) {
  toast('Stored workspace data could not be validated. It was not overwritten.');
  localStorage.removeItem(WORKSPACE_LOAD_ERROR_KEY);
}
renderDashboard();
initEmployees();
initOnboarding();
initDocuments();
initWorkspace();
