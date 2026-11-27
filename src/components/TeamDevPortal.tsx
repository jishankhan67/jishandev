import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Code2,
  ExternalLink,
  FolderPlus,
  KeyRound,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageSquarePlus,
  Palette,
  PlusCircle,
  Save,
  Server,
  Shield,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  StickyNote,
  Trash2,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import { MagicCard, type MagicAccent } from './MagicCard';
import type {
  DeveloperAvailability,
  TaskCategory,
  TaskPriority,
  TaskStatus,
  TeamMemberProfile,
  TeamMemberPublic,
  TeamProject,
  WorkTask,
} from '../types/collaboration';

interface TeamDevPortalProps {
  teamMembers: TeamMemberPublic[];
  teamProjects: TeamProject[];
  workTasks: WorkTask[];
  adminConfigured: boolean;
  currentUser: TeamMemberProfile | null;
  authToken: string | null;
  onAuthSuccess: (token: string, profile: TeamMemberProfile) => void;
  onLogout: () => Promise<void>;
  onProfileUpdated: (profile: TeamMemberProfile) => void;
  onProjectCreated: (project: TeamProject) => void;
  onTaskCreated: (task: WorkTask) => void;
  onTaskUpdated: (task: WorkTask) => void;
  onTaskDeleted: (taskId: string) => void;
}

type AuthMode = 'register' | 'login' | 'admin';
type PortalView = 'tasks' | 'projects' | 'roster' | 'profile';

const CATEGORY_CONFIG: {
  id: 'all' | TaskCategory;
  label: string;
  Icon: typeof LayoutGrid;
  activeBg: string;
  iconColor: string;
  accent: MagicAccent;
  textTone: string;
}[] = [
  {
    id: 'all',
    label: 'All Work',
    Icon: LayoutGrid,
    activeBg: 'bg-gradient-to-r from-sky-400 to-blue-500',
    iconColor: 'text-sky-400',
    accent: 'sky',
    textTone: 'text-sky-300',
  },
  {
    id: 'Web Development',
    label: 'Web Dev',
    Icon: Code2,
    activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-500',
    iconColor: 'text-cyan-400',
    accent: 'cyan',
    textTone: 'text-cyan-300',
  },
  {
    id: 'E-Commerce & POS',
    label: 'E-Com & POS',
    Icon: ShoppingCart,
    activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    iconColor: 'text-emerald-400',
    accent: 'emerald',
    textTone: 'text-emerald-300',
  },
  {
    id: 'VPS & Panels',
    label: 'VPS & Panels',
    Icon: Server,
    activeBg: 'bg-gradient-to-r from-amber-400 to-orange-500',
    iconColor: 'text-amber-400',
    accent: 'amber',
    textTone: 'text-amber-300',
  },
  {
    id: 'AI Vibe Coding',
    label: 'AI Vibe',
    Icon: Sparkles,
    activeBg: 'bg-gradient-to-r from-indigo-400 to-violet-500',
    iconColor: 'text-indigo-400',
    accent: 'indigo',
    textTone: 'text-indigo-300',
  },
  {
    id: 'Security & Fixes',
    label: 'Security',
    Icon: ShieldAlert,
    activeBg: 'bg-gradient-to-r from-rose-400 to-pink-500',
    iconColor: 'text-rose-400',
    accent: 'amber',
    textTone: 'text-rose-300',
  },
  {
    id: 'UI / UX Polish',
    label: 'UI / UX',
    Icon: Palette,
    activeBg: 'bg-gradient-to-r from-violet-400 to-fuchsia-500',
    iconColor: 'text-violet-400',
    accent: 'indigo',
    textTone: 'text-violet-300',
  },
];

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  Low: 'text-slate-300 border-slate-500/40 bg-slate-900/60',
  Medium: 'text-sky-300 border-sky-400/40 bg-sky-950/60',
  High: 'text-amber-300 border-amber-400/40 bg-amber-950/60',
  Urgent: 'text-rose-300 border-rose-400/50 bg-rose-950/70',
};

const STATUS_STYLE: Record<TaskStatus, { text: string; bg: string }> = {
  Todo: { text: 'text-slate-200', bg: 'bg-slate-800/80 border-slate-600/50' },
  'In Progress': { text: 'text-cyan-200', bg: 'bg-cyan-950/80 border-cyan-400/50' },
  Review: { text: 'text-indigo-200', bg: 'bg-indigo-950/80 border-indigo-400/50' },
  Done: { text: 'text-emerald-200', bg: 'bg-emerald-950/80 border-emerald-400/50' },
};

const MEMBER_ACCENT_TEXT: Record<TeamMemberPublic['accentColor'], string> = {
  sky: 'text-sky-300',
  cyan: 'text-cyan-300',
  indigo: 'text-indigo-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
};

export function TeamDevPortal({
  teamMembers,
  teamProjects,
  workTasks,
  adminConfigured,
  currentUser,
  authToken,
  onAuthSuccess,
  onLogout,
  onProfileUpdated,
  onProjectCreated,
  onTaskCreated,
  onTaskUpdated,
  onTaskDeleted,
}: TeamDevPortalProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [portalView, setPortalView] = useState<PortalView>('tasks');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TaskCategory>('all');
  const [onlyMyTasks, setOnlyMyTasks] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regSpecialty, setRegSpecialty] = useState('Full-Stack Developer');
  const [regSkills, setRegSkills] = useState('React, Vue, Laravel, Node.js, VPS');
  const [regBio, setRegBio] = useState('');
  const [regPortfolio, setRegPortfolio] = useState('');
  const [regAccent, setRegAccent] = useState<TeamMemberPublic['accentColor']>('cyan');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Profile Editor state
  const [profName, setProfName] = useState('');
  const [profSpecialty, setProfSpecialty] = useState('');
  const [profSkills, setProfSkills] = useState('');
  const [profBio, setProfBio] = useState('');
  const [profPortfolio, setProfPortfolio] = useState('');
  const [profAvailability, setProfAvailability] = useState<DeveloperAvailability>('Available');
  const [profAccent, setProfAccent] = useState<TeamMemberPublic['accentColor']>('sky');
  const [profSaving, setProfSaving] = useState(false);
  const [profStatusMsg, setProfStatusMsg] = useState<string | null>(null);

  // Admin: Create Project state
  const [showAdminForms, setShowAdminForms] = useState(true);
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState<TaskCategory>('Web Development');
  const [projClient, setProjClient] = useState('');
  const [projStack, setProjStack] = useState('');
  const [projDeadline, setProjDeadline] = useState('2026-12-20');
  const [projBusy, setProjBusy] = useState(false);

  // Admin: Create Work Task state
  const [taskProjectId, setTaskProjectId] = useState(teamProjects[0]?.id ?? '');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('Web Development');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('High');
  const [taskAssigneeId, setTaskAssigneeId] = useState('unassigned');
  const [taskDueDate, setTaskDueDate] = useState('2026-12-12');
  const [taskAdminNote, setTaskAdminNote] = useState('');
  const [taskBusy, setTaskBusy] = useState(false);
  const [adminActionMsg, setAdminActionMsg] = useState<string | null>(null);
  const [adminActionErr, setAdminActionErr] = useState<string | null>(null);

  // Task inline note / admin note editing
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [adminNoteEdits, setAdminNoteEdits] = useState<Record<string, string>>({});
  const [editingAdminNoteId, setEditingAdminNoteId] = useState<string | null>(null);
  const [taskActionErr, setTaskActionErr] = useState<string | null>(null);

  const openProfileEditor = (user: TeamMemberProfile) => {
    setProfName(user.name);
    setProfSpecialty(user.specialty);
    setProfSkills(user.skills.join(', '));
    setProfBio(user.bio);
    setProfPortfolio(user.portfolioUrl);
    setProfAvailability(user.availability);
    setProfAccent(user.accentColor);
    setProfStatusMsg(null);
    setPortalView('profile');
  };

  const apiCall = async <T,>(
    url: string,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    body?: unknown
  ): Promise<T> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    const res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(typeof data?.error === 'string' ? data.error : 'Request failed');
    }
    return data as T;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const data = await apiCall<{ token: string; profile: TeamMemberProfile }>(
        '/api/team/register',
        'POST',
        {
          name: regName,
          email: regEmail,
          password: regPassword,
          specialty: regSpecialty,
          skills: regSkills,
          bio: regBio,
          portfolioUrl: regPortfolio,
          accentColor: regAccent,
        }
      );
      setRegPassword('');
      onAuthSuccess(data.token, data.profile);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to create developer account.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDevLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const data = await apiCall<{ token: string; profile: TeamMemberProfile }>(
        '/api/team/login',
        'POST',
        { email: loginEmail, password: loginPassword }
      );
      setLoginPassword('');
      onAuthSuccess(data.token, data.profile);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const endpoint = adminConfigured ? '/api/team/admin-login' : '/api/team/admin-claim';
      const data = await apiCall<{ token: string; profile: TeamMemberProfile }>(
        endpoint,
        'POST',
        { passcode: adminPasscode }
      );
      setAdminPasscode('');
      onAuthSuccess(data.token, data.profile);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfSaving(true);
    setProfStatusMsg(null);
    try {
      const data = await apiCall<{ profile: TeamMemberProfile }>('/api/team/profile', 'PUT', {
        name: profName,
        specialty: profSpecialty,
        skills: profSkills,
        bio: profBio,
        portfolioUrl: profPortfolio,
        availability: profAvailability,
        accentColor: profAccent,
      });
      onProfileUpdated(data.profile);
      setProfStatusMsg('Profile saved & synced across the team.');
    } catch (err) {
      setProfStatusMsg(err instanceof Error ? err.message : 'Could not update profile.');
    } finally {
      setProfSaving(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminActionErr(null);
    setAdminActionMsg(null);
    setProjBusy(true);
    try {
      const created = await apiCall<TeamProject>('/api/team/projects', 'POST', {
        title: projTitle,
        category: projCategory,
        clientName: projClient,
        stack: projStack,
        deadline: projDeadline,
      });
      onProjectCreated(created);
      setTaskProjectId(created.id);
      setProjTitle('');
      setProjClient('');
      setProjStack('');
      setAdminActionMsg(`Project "${created.title}" created.`);
    } catch (err) {
      setAdminActionErr(err instanceof Error ? err.message : 'Failed to create project.');
    } finally {
      setProjBusy(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminActionErr(null);
    setAdminActionMsg(null);
    setTaskBusy(true);
    try {
      const created = await apiCall<WorkTask>('/api/team/tasks', 'POST', {
        projectId: taskProjectId || teamProjects[0]?.id,
        title: taskTitle,
        description: taskDesc,
        category: taskCategory,
        priority: taskPriority,
        assignedToId: taskAssigneeId,
        dueDate: taskDueDate,
        adminNote: taskAdminNote,
      });
      onTaskCreated(created);
      setTaskTitle('');
      setTaskDesc('');
      setTaskAdminNote('');
      setAdminActionMsg(`Task "${created.title}" assigned to ${created.assignedToName}.`);
    } catch (err) {
      setAdminActionErr(err instanceof Error ? err.message : 'Failed to create task.');
    } finally {
      setTaskBusy(false);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, status: TaskStatus) => {
    setTaskActionErr(null);
    try {
      const updated = await apiCall<WorkTask>(
        `/api/team/tasks/${encodeURIComponent(taskId)}`,
        'PATCH',
        { status }
      );
      onTaskUpdated(updated);
    } catch (err) {
      setTaskActionErr(err instanceof Error ? err.message : 'Unable to update task status.');
    }
  };

  const handleSaveAdminNote = async (taskId: string) => {
    setTaskActionErr(null);
    try {
      const updated = await apiCall<WorkTask>(
        `/api/team/tasks/${encodeURIComponent(taskId)}`,
        'PATCH',
        { adminNote: adminNoteEdits[taskId] ?? '' }
      );
      onTaskUpdated(updated);
      setEditingAdminNoteId(null);
    } catch (err) {
      setTaskActionErr(err instanceof Error ? err.message : 'Unable to update admin note.');
    }
  };

  const handleAddTaskNote = async (taskId: string) => {
    const body = (noteDrafts[taskId] ?? '').trim();
    if (!body) return;
    setTaskActionErr(null);
    try {
      const updated = await apiCall<WorkTask>(
        `/api/team/tasks/${encodeURIComponent(taskId)}/notes`,
        'POST',
        { body }
      );
      onTaskUpdated(updated);
      setNoteDrafts((prev) => ({ ...prev, [taskId]: '' }));
    } catch (err) {
      setTaskActionErr(err instanceof Error ? err.message : 'Unable to add task note.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    setTaskActionErr(null);
    try {
      await apiCall<{ taskId: string }>(
        `/api/team/tasks/${encodeURIComponent(taskId)}`,
        'DELETE'
      );
      onTaskDeleted(taskId);
    } catch (err) {
      setTaskActionErr(err instanceof Error ? err.message : 'Unable to delete task.');
    }
  };

  const visibleTasks = useMemo(() => {
    return workTasks.filter((task) => {
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (onlyMyTasks && currentUser) {
        return task.assignedToId === currentUser.id || task.assignedToId === 'unassigned';
      }
      return true;
    });
  }, [workTasks, categoryFilter, onlyMyTasks, currentUser]);

  const myStats = useMemo(() => {
    if (!currentUser) {
      return {
        assigned: workTasks.length,
        inProgress: workTasks.filter((t) => t.status === 'In Progress').length,
        done: workTasks.filter((t) => t.status === 'Done').length,
      };
    }
    const mine = workTasks.filter((t) => t.assignedToId === currentUser.id);
    return {
      assigned: mine.length,
      inProgress: mine.filter((t) => t.status === 'In Progress').length,
      done: mine.filter((t) => t.status === 'Done').length,
    };
  }, [workTasks, currentUser]);

  return (
    <section
      id="team"
      className="navy-band-elevated border-t border-sky-400/15 py-16 lg:py-24 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/4 w-[440px] h-[440px] rounded-full bg-emerald-500/10 blur-3xl animate-sky-ambient"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header & Welcome Banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-emerald-300 tracking-wide">
              Team Developer Portal · Admin Project & Task Board
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Welcome Team Dev —{' '}
              <span className="sky-gradient-text">
                manage profiles, project work, tasks & admin notes.
              </span>
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
              Team developers can create an account, update their skill profile, track assigned
              tasks by category, and post progress notes — managed by Admin project assignments.
            </p>
          </div>

          {/* Portal Sub-Menu with Unique Colors & Icons */}
          <div
            role="tablist"
            aria-label="Team Developer Portal Views"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#061024]/95 border border-sky-400/20 rounded-xl self-start"
          >
            {(
              [
                {
                  id: 'tasks',
                  label: `Work & Tasks (${workTasks.length})`,
                  Icon: ClipboardList,
                  activeClass: 'bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950',
                  iconTone: 'text-sky-400',
                },
                {
                  id: 'projects',
                  label: `Projects (${teamProjects.length})`,
                  Icon: Briefcase,
                  activeClass: 'bg-gradient-to-r from-cyan-400 to-teal-500 text-slate-950',
                  iconTone: 'text-cyan-400',
                },
                {
                  id: 'roster',
                  label: `Team Devs (${teamMembers.length})`,
                  Icon: Users,
                  activeClass: 'bg-gradient-to-r from-emerald-400 to-green-500 text-slate-950',
                  iconTone: 'text-emerald-400',
                },
                ...(currentUser
                  ? [
                      {
                        id: 'profile' as const,
                        label: 'My Profile',
                        Icon: UserCog,
                        activeClass: 'bg-gradient-to-r from-indigo-400 to-violet-500 text-slate-950',
                        iconTone: 'text-indigo-400',
                      },
                    ]
                  : []),
              ] as const
            ).map(({ id, label, Icon, activeClass, iconTone }) => {
              const selected = portalView === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    if (id === 'profile' && currentUser) {
                      openProfileEditor(currentUser);
                    } else {
                      setPortalView(id);
                    }
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    selected
                      ? `${activeClass} shadow-md`
                      : 'text-slate-300 hover:text-white hover:bg-[#0B1D3D]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${selected ? 'text-slate-950' : iconTone}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Account Welcome Card OR Onboarding/Auth Card */}
        {currentUser ? (
          <MagicCard
            variant="dark"
            accent={currentUser.role === 'admin' ? 'indigo' : 'emerald'}
            className="bg-[#0A1936]/95 border border-emerald-400/30 rounded-2xl p-6 sm:p-7"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      currentUser.role === 'admin' ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {currentUser.role === 'admin' ? (
                      <Shield className="w-4 h-4" />
                    ) : (
                      <UserCheck className="w-4 h-4" />
                    )}
                    <span>
                      {currentUser.role === 'admin'
                        ? 'Lead Admin Command Active'
                        : 'Team Developer Verified'}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-sky-400/40">
                    ·
                  </span>
                  <span className="text-cyan-300">{currentUser.specialty}</span>
                  <span aria-hidden="true" className="text-sky-400/40">
                    ·
                  </span>
                  <span className="text-slate-300">{currentUser.availability}</span>
                </div>

                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Welcome back, <span className="sky-gradient-text">{currentUser.name}</span>!
                </h3>
                <p className="text-sm text-slate-300 max-w-2xl">{currentUser.bio}</p>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-[#061024] border border-sky-400/20 rounded-xl px-3.5 py-2.5">
                    <div className="font-mono text-lg font-bold text-sky-300 tabular-nums">
                      {myStats.assigned}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {currentUser.role === 'admin' ? 'Total Tasks' : 'My Tasks'}
                    </div>
                  </div>
                  <div className="bg-[#061024] border border-cyan-400/20 rounded-xl px-3.5 py-2.5">
                    <div className="font-mono text-lg font-bold text-cyan-300 tabular-nums">
                      {myStats.inProgress}
                    </div>
                    <div className="text-[11px] text-slate-400">Active</div>
                  </div>
                  <div className="bg-[#061024] border border-emerald-400/20 rounded-xl px-3.5 py-2.5">
                    <div className="font-mono text-lg font-bold text-emerald-300 tabular-nums">
                      {myStats.done}
                    </div>
                    <div className="text-[11px] text-slate-400">Done</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openProfileEditor(currentUser)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-[#061024] hover:bg-[#102652] border border-indigo-400/40 rounded-lg transition-colors cursor-pointer"
                  >
                    <UserCog className="w-4 h-4 text-indigo-300" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-rose-200 bg-[#061024] hover:bg-rose-950/60 border border-rose-400/35 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-300" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          </MagicCard>
        ) : (
          <div className="bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-sky-400/15 pb-5">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Join the Team Dev Workspace or Sign In as Admin
                </h3>
                <p className="mt-1 text-sm text-slate-300">
                  Create your developer account to save your profile and update work tasks, or log
                  in as Admin to assign projects, tasks, categories, and notes.
                </p>
              </div>

              {/* Colorful Auth Switcher Buttons with Icons */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#061024] border border-sky-400/20 rounded-xl self-start">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <UserPlus
                    className={`w-3.5 h-3.5 ${
                      authMode === 'register' ? 'text-slate-950' : 'text-emerald-400'
                    }`}
                  />
                  <span>Create Dev Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-gradient-to-r from-sky-400 to-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <LogIn
                    className={`w-3.5 h-3.5 ${
                      authMode === 'login' ? 'text-slate-950' : 'text-sky-400'
                    }`}
                  />
                  <span>Dev Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('admin');
                    setAuthError(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    authMode === 'admin'
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <KeyRound
                    className={`w-3.5 h-3.5 ${
                      authMode === 'admin' ? 'text-slate-950' : 'text-amber-400'
                    }`}
                  />
                  <span>{adminConfigured ? 'Admin Login' : 'Setup Admin'}</span>
                </button>
              </div>
            </div>

            {authError && (
              <p className="mt-4 text-xs font-medium text-rose-300 bg-rose-950/50 border border-rose-400/30 rounded-lg px-3.5 py-2">
                {authError}
              </p>
            )}

            {authMode === 'register' && (
              <form onSubmit={handleRegister} className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="dev-reg-name" className="block text-xs font-semibold text-slate-200">
                    Developer Name
                  </label>
                  <input
                    id="dev-reg-name"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Tanvir Ahmed"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dev-reg-email" className="block text-xs font-semibold text-slate-200">
                    Email Address
                  </label>
                  <input
                    id="dev-reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="dev@team.com"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dev-reg-pass" className="block text-xs font-semibold text-slate-200">
                    Password (6+ chars)
                  </label>
                  <input
                    id="dev-reg-pass"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dev-reg-spec" className="block text-xs font-semibold text-slate-200">
                    Primary Specialty
                  </label>
                  <input
                    id="dev-reg-spec"
                    type="text"
                    value={regSpecialty}
                    onChange={(e) => setRegSpecialty(e.target.value)}
                    placeholder="e.g. Laravel & Vue Developer"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dev-reg-skills" className="block text-xs font-semibold text-slate-200">
                    Tech Stack Skills (comma separated)
                  </label>
                  <input
                    id="dev-reg-skills"
                    type="text"
                    value={regSkills}
                    onChange={(e) => setRegSkills(e.target.value)}
                    placeholder="React, Laravel, CloudPanel"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dev-reg-url" className="block text-xs font-semibold text-slate-200">
                    Portfolio / GitHub URL (optional)
                  </label>
                  <input
                    id="dev-reg-url"
                    type="url"
                    value={regPortfolio}
                    onChange={(e) => setRegPortfolio(e.target.value)}
                    placeholder="https://github.com/username"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="dev-reg-bio" className="block text-xs font-semibold text-slate-200">
                    Short Bio
                  </label>
                  <input
                    id="dev-reg-bio"
                    type="text"
                    value={regBio}
                    onChange={(e) => setRegBio(e.target.value)}
                    placeholder="Tell clients & team leads what you build best..."
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label htmlFor="dev-reg-accent" className="block text-xs font-semibold text-slate-200">
                      Badge Color
                    </label>
                    <select
                      id="dev-reg-accent"
                      value={regAccent}
                      onChange={(e) =>
                        setRegAccent(e.target.value as TeamMemberPublic['accentColor'])
                      }
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                    >
                      <option value="cyan">Cyan</option>
                      <option value="emerald">Emerald</option>
                      <option value="sky">Sky Blue</option>
                      <option value="indigo">Indigo</option>
                      <option value="amber">Amber</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:brightness-110 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{authBusy ? 'Creating...' : 'Create Account'}</span>
                  </button>
                </div>
              </form>
            )}

            {authMode === 'login' && (
              <form onSubmit={handleDevLogin} className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label htmlFor="dev-login-email" className="block text-xs font-semibold text-slate-200">
                    Developer Email
                  </label>
                  <input
                    id="dev-login-email"
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="dev@team.com"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="dev-login-pass" className="block text-xs font-semibold text-slate-200">
                    Password
                  </label>
                  <input
                    id="dev-login-pass"
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="sky-cta inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{authBusy ? 'Signing In...' : 'Sign In as Developer'}</span>
                </button>
              </form>
            )}

            {authMode === 'admin' && (
              <form onSubmit={handleAdminAuth} className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <label htmlFor="admin-pass" className="block text-xs font-semibold text-slate-200">
                    {adminConfigured
                      ? 'Admin Passcode (Freelancer Jishan Lead Control)'
                      : 'First-Run Admin Claim: Choose Lead Admin Password (6+ chars)'}
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder={
                      adminConfigured
                        ? 'Enter admin password'
                        : 'Set initial admin password to unlock project & task assignment'
                    }
                    className="mt-1 w-full rounded-lg border border-amber-400/30 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 disabled:opacity-60 rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <Shield className="w-4 h-4" />
                  <span>
                    {authBusy
                      ? 'Verifying...'
                      : adminConfigured
                        ? 'Unlock Admin Portal'
                        : 'Claim Admin Access'}
                  </span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Admin Command Center: Create Projects & Assign Work Tasks + Notes */}
        {currentUser?.role === 'admin' && (
          <div className="bg-[#0A1936]/90 border border-amber-400/30 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-400/15 pb-4">
              <div className="flex items-center gap-2.5">
                <Shield className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Admin Project & Task Assignment Console
                  </h3>
                  <p className="text-xs text-slate-300">
                    Create projects, assign categorized work tasks to team developers, and attach
                    direct Admin Notes.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminForms((prev) => !prev)}
                className="px-3 py-1.5 text-xs font-semibold text-amber-200 bg-[#061024] border border-amber-400/35 rounded-lg cursor-pointer"
              >
                {showAdminForms ? 'Hide Console' : 'Show Console'}
              </button>
            </div>

            {adminActionErr && (
              <p className="text-xs text-rose-300 bg-rose-950/60 border border-rose-400/30 rounded-lg px-3 py-2">
                {adminActionErr}
              </p>
            )}
            {adminActionMsg && (
              <p className="text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-400/30 rounded-lg px-3 py-2">
                {adminActionMsg}
              </p>
            )}

            {showAdminForms && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Create Project */}
                <form
                  onSubmit={handleCreateProject}
                  className="lg:col-span-5 bg-[#061024]/90 border border-sky-400/20 rounded-xl p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-cyan-300">
                    <FolderPlus className="w-4 h-4" />
                    <span>Create New Team Project</span>
                  </div>
                  <input
                    type="text"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="Project title (e.g. Crypto Exchange Portal)"
                    className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={projCategory}
                      onChange={(e) => setProjCategory(e.target.value as TaskCategory)}
                      aria-label="Project category"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                    >
                      {CATEGORY_CONFIG.filter((c) => c.id !== 'all').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.id}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={projDeadline}
                      onChange={(e) => setProjDeadline(e.target.value)}
                      aria-label="Project deadline"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={projClient}
                      onChange={(e) => setProjClient(e.target.value)}
                      placeholder="Client name"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={projStack}
                      onChange={(e) => setProjStack(e.target.value)}
                      placeholder="Stack (Laravel, React...)"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={projBusy}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:brightness-110 disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>{projBusy ? 'Creating...' : 'Create Project'}</span>
                  </button>
                </form>

                {/* Assign Task + Admin Note */}
                <form
                  onSubmit={handleCreateTask}
                  className="lg:col-span-7 bg-[#061024]/90 border border-amber-400/20 rounded-xl p-5 space-y-3.5"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                    <PlusCircle className="w-4 h-4" />
                    <span>Give Work Task & Admin Note to Team Dev</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={taskProjectId || teamProjects[0]?.id || ''}
                      onChange={(e) => setTaskProjectId(e.target.value)}
                      aria-label="Target project"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      {teamProjects.map((proj) => (
                        <option key={proj.id} value={proj.id}>
                          {proj.title}
                        </option>
                      ))}
                    </select>
                    <select
                      value={taskAssigneeId}
                      onChange={(e) => setTaskAssigneeId(e.target.value)}
                      aria-label="Assign to developer"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value="unassigned">Open for Any Team Dev</option>
                      {teamMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.specialty})
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    placeholder="Task headline (e.g. Configure aaPanel Redis + Laravel Queue)"
                    className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={taskCategory}
                      onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
                      aria-label="Task category"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      {CATEGORY_CONFIG.filter((c) => c.id !== 'all').map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.id}
                        </option>
                      ))}
                    </select>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                      aria-label="Task priority"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="High">High Priority</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      aria-label="Task due date"
                      className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    placeholder="Task details and acceptance criteria..."
                    className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />

                  <input
                    type="text"
                    value={taskAdminNote}
                    onChange={(e) => setTaskAdminNote(e.target.value)}
                    placeholder="Admin Note / Special Instructions for developer..."
                    className="w-full rounded-lg border border-amber-400/30 bg-[#0A1936] px-3 py-2 text-xs sm:text-sm text-amber-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                  />

                  <button
                    type="submit"
                    disabled={taskBusy}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-orange-400 hover:brightness-110 disabled:opacity-60 rounded-lg cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{taskBusy ? 'Assigning...' : 'Assign Task & Admin Note'}</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Active View Content */}
        <AnimatePresence mode="wait">
          {portalView === 'tasks' && (
            <motion.div
              key="portal-tasks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Multi-Color Category Filter Bar with Unique Icons */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Filter work tasks by category"
                  className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#061024]/95 border border-sky-400/20 rounded-xl"
                >
                  {CATEGORY_CONFIG.map(({ id, label, Icon, activeBg, iconColor }) => {
                    const selected = categoryFilter === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setCategoryFilter(id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap cursor-pointer ${
                          selected
                            ? `${activeBg} text-slate-950 shadow-sm`
                            : 'text-slate-300 hover:text-white hover:bg-[#0B1D3D]'
                        }`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            selected ? 'text-slate-950' : iconColor
                          }`}
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {currentUser && (
                  <button
                    type="button"
                    onClick={() => setOnlyMyTasks((prev) => !prev)}
                    className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer self-start md:self-auto ${
                      onlyMyTasks
                        ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-[#061024] text-slate-200 border-sky-400/25 hover:border-emerald-400/50'
                    }`}
                  >
                    <UserCheck
                      className={`w-4 h-4 ${onlyMyTasks ? 'text-slate-950' : 'text-emerald-400'}`}
                    />
                    <span>{onlyMyTasks ? 'Showing: Your Work' : 'Filter: Your Work Only'}</span>
                  </button>
                )}
              </div>

              {taskActionErr && (
                <p className="text-xs text-rose-300 bg-rose-950/60 border border-rose-400/30 rounded-lg px-3.5 py-2">
                  {taskActionErr}
                </p>
              )}

              {visibleTasks.length === 0 ? (
                <div className="bg-[#0A1936]/90 border border-sky-400/15 rounded-2xl p-10 text-center text-sm text-slate-300">
                  No tasks match this category filter yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {visibleTasks.map((task) => {
                    const catMeta =
                      CATEGORY_CONFIG.find((c) => c.id === task.category) ?? CATEGORY_CONFIG[0];
                    const CatIcon = catMeta.Icon;
                    const canChangeStatus =
                      currentUser &&
                      (currentUser.role === 'admin' ||
                        task.assignedToId === currentUser.id ||
                        task.assignedToId === 'unassigned');

                    return (
                      <MagicCard
                        key={task.id}
                        variant="dark"
                        accent={catMeta.accent}
                        className="bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span
                              className={`inline-flex items-center gap-1.5 font-semibold ${catMeta.textTone}`}
                            >
                              <CatIcon className="w-3.5 h-3.5" />
                              <span>{task.category}</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                                  PRIORITY_STYLE[task.priority]
                                }`}
                              >
                                {task.priority}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold ${
                                  STATUS_STYLE[task.status].bg
                                } ${STATUS_STYLE[task.status].text}`}
                              >
                                {task.status}
                              </span>
                            </div>
                          </div>

                          <div>
                            <div className="text-[11px] font-mono text-slate-400">
                              Project: {task.projectTitle}
                            </div>
                            <h4 className="mt-1 font-display text-lg font-bold text-white">
                              {task.title}
                            </h4>
                            <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                              {task.description}
                            </p>
                          </div>

                          {/* Admin Note Box */}
                          {(task.adminNote || currentUser?.role === 'admin') && (
                            <div className="bg-[#061024] border border-amber-400/30 rounded-xl p-3.5 space-y-2">
                              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-300">
                                <span className="inline-flex items-center gap-1.5">
                                  <StickyNote className="w-3.5 h-3.5" />
                                  <span>Admin Instruction Note</span>
                                </span>
                                {currentUser?.role === 'admin' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (editingAdminNoteId === task.id) {
                                        setEditingAdminNoteId(null);
                                      } else {
                                        setAdminNoteEdits((prev) => ({
                                          ...prev,
                                          [task.id]: task.adminNote,
                                        }));
                                        setEditingAdminNoteId(task.id);
                                      }
                                    }}
                                    className="text-[11px] text-sky-300 hover:text-sky-200 cursor-pointer"
                                  >
                                    {editingAdminNoteId === task.id ? 'Cancel' : 'Edit Note'}
                                  </button>
                                )}
                              </div>

                              {editingAdminNoteId === task.id ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={adminNoteEdits[task.id] ?? ''}
                                    onChange={(e) =>
                                      setAdminNoteEdits((prev) => ({
                                        ...prev,
                                        [task.id]: e.target.value,
                                      }))
                                    }
                                    className="flex-1 rounded-lg border border-amber-400/30 bg-[#0A1936] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveAdminNote(task.id)}
                                    className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg cursor-pointer"
                                  >
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <p className="text-xs text-amber-100/90 leading-relaxed">
                                  {task.adminNote || 'No admin note added yet.'}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Developer / Team Notes */}
                          {task.notes.length > 0 && (
                            <div className="space-y-2 pt-1">
                              {task.notes.map((note) => (
                                <div
                                  key={note.id}
                                  className="bg-[#061024]/80 border border-sky-400/15 rounded-lg px-3 py-2 text-xs"
                                >
                                  <span className="font-semibold text-white">
                                    {note.authorName}
                                  </span>{' '}
                                  <span className="text-sky-300">
                                    ({note.authorRole === 'admin' ? 'Admin' : 'Team Dev'})
                                  </span>
                                  : <span className="text-slate-200">{note.body}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t border-sky-400/15 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                            <span>
                              Assigned to:{' '}
                              <strong className="text-white">{task.assignedToName}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono text-slate-400">
                              <Clock className="w-3.5 h-3.5 text-sky-400" />
                              <span>Due {task.dueDate}</span>
                            </span>
                          </div>

                          {/* Status controls for signed-in developer / admin */}
                          {currentUser && (
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              {canChangeStatus && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {(['Todo', 'In Progress', 'Review', 'Done'] as const).map(
                                    (st) => (
                                      <button
                                        key={st}
                                        type="button"
                                        onClick={() => handleUpdateTaskStatus(task.id, st)}
                                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                                          task.status === st
                                            ? 'bg-sky-400 text-slate-950 border-sky-300'
                                            : 'bg-[#061024] text-slate-300 border-sky-400/20 hover:border-sky-400'
                                        }`}
                                      >
                                        {st}
                                      </button>
                                    )
                                  )}
                                </div>
                              )}

                              {currentUser.role === 'admin' && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTask(task.id)}
                                  aria-label={`Delete task ${task.title}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-950/60 border border-rose-400/25 rounded-md cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remove</span>
                                </button>
                              )}
                            </div>
                          )}

                          {/* Add progress note (authenticated) */}
                          {currentUser && (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={noteDrafts[task.id] ?? ''}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({
                                    ...prev,
                                    [task.id]: e.target.value,
                                  }))
                                }
                                placeholder="Add progress note or blocker..."
                                className="flex-1 rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddTaskNote(task.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg cursor-pointer shrink-0"
                              >
                                <MessageSquarePlus className="w-3.5 h-3.5" />
                                <span>Note</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </MagicCard>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {portalView === 'projects' && (
            <motion.div
              key="portal-projects"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {teamProjects.map((project, idx) => {
                const accents: MagicAccent[] = ['cyan', 'sky', 'indigo', 'emerald'];
                const accent = accents[idx % accents.length];
                const taskCount = workTasks.filter((t) => t.projectId === project.id).length;
                return (
                  <MagicCard
                    key={project.id}
                    variant="dark"
                    accent={accent}
                    className="bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-cyan-300">{project.category}</span>
                        <span className="font-mono text-emerald-300">{project.status}</span>
                      </div>
                      <h4 className="mt-2 font-display text-xl font-bold text-white">
                        {project.title}
                      </h4>
                      <p className="mt-1.5 text-xs text-slate-300">
                        Client: <strong className="text-white">{project.clientName}</strong>
                      </p>
                      <div className="mt-3 text-xs font-mono text-sky-300">{project.stack}</div>
                    </div>

                    <div className="pt-4 border-t border-sky-400/15 flex items-center justify-between text-xs text-slate-400">
                      <span>{taskCount} work tasks</span>
                      <span className="font-mono">Deadline {project.deadline}</span>
                    </div>
                  </MagicCard>
                );
              })}
            </motion.div>
          )}

          {portalView === 'roster' && (
            <motion.div
              key="portal-roster"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {teamMembers.map((member) => {
                const assignedCount = workTasks.filter(
                  (t) => t.assignedToId === member.id
                ).length;
                return (
                  <MagicCard
                    key={member.id}
                    variant="dark"
                    accent={member.accentColor}
                    className="bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${MEMBER_ACCENT_TEXT[member.accentColor]}`}
                        >
                          {member.role === 'admin' ? 'Lead Admin' : 'Team Developer'}
                        </span>
                        <span className="text-emerald-300 font-medium">
                          {member.availability}
                        </span>
                      </div>

                      <h4 className="mt-2 font-display text-xl font-bold text-white">
                        {member.name}
                      </h4>
                      <div className="text-xs font-medium text-sky-300 mt-0.5">
                        {member.specialty}
                      </div>
                      <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                        {member.bio}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {member.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 text-[11px] font-mono text-slate-200 bg-[#061024] border border-sky-400/20 rounded-md"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-sky-400/15 flex items-center justify-between text-xs text-slate-300">
                      <span>{assignedCount} active tasks</span>
                      {member.portfolioUrl && (
                        <a
                          href={member.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200"
                        >
                          <span>Profile Link</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </MagicCard>
                );
              })}
            </motion.div>
          )}

          {portalView === 'profile' && currentUser && (
            <motion.div
              key="portal-profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0A1936]/90 border border-indigo-400/30 rounded-2xl p-6 sm:p-8 max-w-3xl"
            >
              <div className="flex items-center gap-2.5 pb-4 border-b border-sky-400/15">
                <UserCog className="w-5 h-5 text-indigo-300" />
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    Save & Update Your Developer Profile
                  </h3>
                  <p className="text-xs text-slate-300">
                    Changes update your card on the Team Dev Roster and active task assignments
                    instantly.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-200">
                      Display Name
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profName}
                      onChange={(e) => setProfName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="prof-spec" className="block text-xs font-semibold text-slate-200">
                      Specialty
                    </label>
                    <input
                      id="prof-spec"
                      type="text"
                      value={profSpecialty}
                      onChange={(e) => setProfSpecialty(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="prof-avail" className="block text-xs font-semibold text-slate-200">
                      Availability
                    </label>
                    <select
                      id="prof-avail"
                      value={profAvailability}
                      onChange={(e) =>
                        setProfAvailability(e.target.value as DeveloperAvailability)
                      }
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    >
                      <option value="Available">Available</option>
                      <option value="On Sprint">On Sprint</option>
                      <option value="Busy">Busy</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prof-accent" className="block text-xs font-semibold text-slate-200">
                      Profile Color Accent
                    </label>
                    <select
                      id="prof-accent"
                      value={profAccent}
                      onChange={(e) =>
                        setProfAccent(e.target.value as TeamMemberPublic['accentColor'])
                      }
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    >
                      <option value="sky">Sky Blue</option>
                      <option value="cyan">Cyan</option>
                      <option value="emerald">Emerald</option>
                      <option value="indigo">Indigo</option>
                      <option value="amber">Amber</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prof-url" className="block text-xs font-semibold text-slate-200">
                      Portfolio / GitHub URL
                    </label>
                    <input
                      id="prof-url"
                      type="url"
                      value={profPortfolio}
                      onChange={(e) => setProfPortfolio(e.target.value)}
                      placeholder="https://..."
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-skills" className="block text-xs font-semibold text-slate-200">
                    Skills (comma separated)
                  </label>
                  <input
                    id="prof-skills"
                    type="text"
                    value={profSkills}
                    onChange={(e) => setProfSkills(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="prof-bio" className="block text-xs font-semibold text-slate-200">
                    Developer Bio
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={3}
                    value={profBio}
                    onChange={(e) => setProfBio(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>

                {profStatusMsg && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{profStatusMsg}</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={profSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-gradient-to-r from-indigo-400 to-sky-400 hover:brightness-110 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{profSaving ? 'Saving...' : 'Save & Update Profile'}</span>
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
