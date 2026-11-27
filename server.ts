import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  ChatMessage,
  ChatRoomId,
  CommunityPost,
  CommunityReply,
  DeveloperAvailability,
  ParticipantRole,
  ProjectReview,
  PublicMeeting,
  TaskCategory,
  TaskNote,
  TaskPriority,
  TaskStatus,
  TeamAccountRole,
  TeamMemberProfile,
  TeamMemberPublic,
  TeamProject,
  WorkTask,
  WsServerEvent,
} from './src/types/collaboration.ts';

interface StoredMeeting extends PublicMeeting {
  privateContact: string;
}

interface StoredTeamAccount extends TeamMemberProfile {
  passwordHash: string;
}

interface StoreSchema {
  reviews: ProjectReview[];
  meetings: StoredMeeting[];
  chatMessages: ChatMessage[];
  communityPosts: CommunityPost[];
  teamMembers: StoredTeamAccount[];
  teamProjects: TeamProject[];
  workTasks: WorkTask[];
  adminCredentialHash: string;
}

interface SessionRecord {
  tokenHash: string;
  memberId: string;
  role: TeamAccountRole;
  expiresAt: number;
}

interface AuthedRequest extends Request {
  authSession?: SessionRecord;
  authMember?: StoredTeamAccount;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'collaboration-store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const activeSessions = new Map<string, SessionRecord>();

const VALID_ROOMS: ReadonlySet<ChatRoomId> = new Set([
  'client-desk',
  'dev-team-collab',
  'vps-panel-ops',
]);

const VALID_ROLES: ReadonlySet<ParticipantRole> = new Set([
  'Client',
  'Developer',
  'Team Partner',
]);

const VALID_MEET_TYPES: ReadonlySet<PublicMeeting['meetType']> = new Set([
  'Discovery Call',
  'VPS Emergency Rescue',
  'Code & Architecture Sync',
  'Team Collaboration',
]);

const VALID_MEET_PLATFORMS: ReadonlySet<PublicMeeting['platform']> = new Set([
  'Google Meet',
  'Zoom',
  'Phone (01789020082)',
  'WhatsApp Call',
]);

const VALID_TOPIC_TAGS: ReadonlySet<CommunityPost['topicTag']> = new Set([
  'Web Development',
  'VPS & Panels',
  'AI Vibe Coding',
  'Client Feedback',
]);

const VALID_TASK_CATEGORIES: ReadonlySet<TaskCategory> = new Set([
  'Web Development',
  'E-Commerce & POS',
  'VPS & Panels',
  'AI Vibe Coding',
  'Security & Fixes',
  'UI / UX Polish',
]);

const VALID_TASK_STATUSES: ReadonlySet<TaskStatus> = new Set([
  'Todo',
  'In Progress',
  'Review',
  'Done',
]);

const VALID_TASK_PRIORITIES: ReadonlySet<TaskPriority> = new Set([
  'Low',
  'Medium',
  'High',
  'Urgent',
]);

const VALID_AVAILABILITY: ReadonlySet<DeveloperAvailability> = new Set([
  'Available',
  'On Sprint',
  'Busy',
]);

const VALID_ACCENTS: ReadonlySet<TeamMemberPublic['accentColor']> = new Set([
  'sky',
  'cyan',
  'indigo',
  'emerald',
  'amber',
]);

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (expectedBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, derivedBuf);
}

function hashToken(rawToken: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(rawToken).digest('hex');
}

function createSession(member: StoredTeamAccount): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  activeSessions.set(tokenHash, {
    tokenHash,
    memberId: member.id,
    role: member.role,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return rawToken;
}

function isAdminConfigured(store: StoreSchema): boolean {
  const envPass = (process.env.ADMIN_PASSCODE ?? '').trim();
  return envPass.length > 0 || Boolean(store.adminCredentialHash);
}

function verifyAdminPasscode(passcode: string, store: StoreSchema): boolean {
  const envPass = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPass.length > 0) {
    const a = crypto.createHash('sha256').update(passcode).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!store.adminCredentialHash) return false;
  return verifyPassword(passcode, store.adminCredentialHash);
}

function toPublicMember(member: StoredTeamAccount): TeamMemberPublic {
  const { passwordHash: _ph, email: _em, ...publicFields } = member;
  return publicFields;
}

function toProfileMember(member: StoredTeamAccount): TeamMemberProfile {
  const { passwordHash: _ph, ...profileFields } = member;
  return profileFields;
}

function createInitialTeamMembers(): StoredTeamAccount[] {
  return [
    {
      id: 'member-jishan-admin',
      name: 'Freelancer Jishan',
      email: 'frelancerjishan@gmail.com',
      role: 'admin',
      specialty: 'Lead Full-Stack & VPS Architect',
      skills: ['React', 'Vue.js', 'Laravel', 'Node.js', 'Python', 'CloudPanel', 'CyberPanel'],
      bio: 'Lead developer & server architect overseeing client web applications, AI vibe coding builds, and production VPS panel deployments.',
      availability: 'Available',
      portfolioUrl: 'https://wa.me/8801789020082',
      accentColor: 'sky',
      passwordHash: '',
      createdAt: '2026-11-15T08:00:00.000Z',
      updatedAt: '2026-11-27T08:00:00.000Z',
    },
  ];
}

function createInitialProjects(): TeamProject[] {
  return [
    {
      id: 'proj-pos-commerce',
      title: 'Multi-Branch POS & E-Commerce Core',
      category: 'E-Commerce & POS',
      clientName: 'Horizon Commerce Group',
      stack: 'Laravel · Vue.js · MySQL · CloudPanel',
      deadline: '2026-12-10',
      status: 'Active',
      createdBy: 'Freelancer Jishan',
      createdAt: '2026-11-20T10:00:00.000Z',
    },
    {
      id: 'proj-vps-cyberpanel',
      title: '48-Site CyberPanel OpenLiteSpeed Cluster',
      category: 'VPS & Panels',
      clientName: 'Northbridge Digital',
      stack: 'CyberPanel · OpenLiteSpeed · Redis · SSL',
      deadline: '2026-12-05',
      status: 'Active',
      createdBy: 'Freelancer Jishan',
      createdAt: '2026-11-22T12:00:00.000Z',
    },
    {
      id: 'proj-ai-vibe-dispatch',
      title: 'AI Vibe Coding Courier & Stream Hub',
      category: 'AI Vibe Coding',
      clientName: 'SwiftHaul Regional',
      stack: 'React · Express · Python · Tailwind CSS',
      deadline: '2026-12-14',
      status: 'Planning',
      createdBy: 'Freelancer Jishan',
      createdAt: '2026-11-25T09:00:00.000Z',
    },
  ];
}

function createInitialTasks(): WorkTask[] {
  return [
    {
      id: 'task-1',
      projectId: 'proj-pos-commerce',
      projectTitle: 'Multi-Branch POS & E-Commerce Core',
      title: 'Optimize barcode POS cart sync & MySQL invoice indexing',
      description:
        'Ensure multi-warehouse stock deduction locks rows cleanly and offline POS receipts reconcile when reconnected.',
      category: 'E-Commerce & POS',
      priority: 'High',
      status: 'In Progress',
      assignedToId: 'unassigned',
      assignedToName: 'Open for Team Dev',
      adminNote:
        'Admin Note: Prioritize composite index on (warehouse_id, sku) before staging deploy on CloudPanel.',
      dueDate: '2026-12-04',
      notes: [
        {
          id: 'tnote-1',
          authorId: 'member-jishan-admin',
          authorName: 'Freelancer Jishan',
          authorRole: 'admin',
          body: 'Staging database snapshot is ready. Ping in Team Dev Chat once PR is pushed.',
          createdAt: '2026-11-26T10:00:00.000Z',
        },
      ],
      createdAt: '2026-11-26T09:30:00.000Z',
      updatedAt: '2026-11-26T10:00:00.000Z',
    },
    {
      id: 'task-2',
      projectId: 'proj-vps-cyberpanel',
      projectTitle: '48-Site CyberPanel OpenLiteSpeed Cluster',
      title: 'Verify wildcard SSL renewals & ModSecurity rules on aaPanel/CyberPanel',
      description:
        'Audit ACME DNS challenge scripts and confirm zero false-positive blocks on Laravel API PUT/PATCH requests.',
      category: 'VPS & Panels',
      priority: 'Urgent',
      status: 'Todo',
      assignedToId: 'unassigned',
      assignedToName: 'Open for Team Dev',
      adminNote:
        'Admin Note: Back up vhost configs before restarting lsws or nginx workers.',
      dueDate: '2026-12-02',
      notes: [],
      createdAt: '2026-11-26T14:00:00.000Z',
      updatedAt: '2026-11-26T14:00:00.000Z',
    },
    {
      id: 'task-3',
      projectId: 'proj-ai-vibe-dispatch',
      projectTitle: 'AI Vibe Coding Courier & Stream Hub',
      title: 'Build responsive React dashboard cards & WebSocket toast alerts',
      description:
        'Polish mobile breakpoints for driver dispatch table and connect live courier ETA push events.',
      category: 'UI / UX Polish',
      priority: 'Medium',
      status: 'Review',
      assignedToId: 'member-jishan-admin',
      assignedToName: 'Freelancer Jishan',
      adminNote:
        'Admin Note: Keep compositor animations smooth at 60fps and maintain deep navy/sky contrast.',
      dueDate: '2026-12-06',
      notes: [],
      createdAt: '2026-11-27T07:30:00.000Z',
      updatedAt: '2026-11-27T07:30:00.000Z',
    },
  ];
}

function createInitialStore(): StoreSchema {
  return {
    reviews: [
      {
        id: 'rev-1',
        projectId: 'saas-billing-laravel',
        projectTitle: 'Multi-Tenant Agency Billing & Client Portal',
        authorName: 'Tariq Mahmud',
        authorRole: 'Operations Director',
        company: 'Northbridge Digital Operations',
        rating: 5,
        comment:
          'Jishan migrated our Laravel SaaS from sluggish shared hosting to CloudPanel on an NVMe VPS and tuned our MySQL indexes. Invoice generation dropped from 4s to under 180ms.',
        createdAt: '2026-11-18T10:30:00.000Z',
      },
      {
        id: 'rev-2',
        projectId: 'vps-cluster-migration',
        projectTitle: '48-Site Shared-to-CyberPanel VPS Consolidation',
        authorName: 'Daniel Park',
        authorRole: 'Founder',
        company: 'Horizon Commerce Group',
        rating: 5,
        comment:
          'Zero downtime across 48 live storefronts. CyberPanel + OpenLiteSpeed LSCache cut our monthly server bill by 64% and handled our flash sale without a single 508 timeout.',
        createdAt: '2026-11-21T15:45:00.000Z',
      },
      {
        id: 'rev-3',
        projectId: 'ai-vibe-ops-hub',
        projectTitle: 'Rapid Logistics Dispatch & Python Automation Hub',
        authorName: 'Elena Vance',
        authorRole: 'Product Lead',
        company: 'SwiftHaul Regional Courier',
        rating: 5,
        comment:
          'Turned our rough AI-prototyped UI into a rock-solid React + Python + MySQL dispatch platform in 9 days. Clean Git handoff and daily check-ins throughout.',
        createdAt: '2026-11-24T09:15:00.000Z',
      },
    ],
    meetings: [
      {
        id: 'meet-1',
        title: 'Laravel + Vue.js SaaS Deployment Review',
        meetType: 'Code & Architecture Sync',
        requesterName: 'Tariq M.',
        date: '2026-11-29',
        timeSlot: '15:00 – 15:45',
        timezone: 'UTC+6 (Dhaka)',
        platform: 'Google Meet',
        status: 'Confirmed',
        createdAt: '2026-11-26T11:00:00.000Z',
        privateContact: 'hidden',
      },
      {
        id: 'meet-2',
        title: 'CyberPanel OpenLiteSpeed Tuning & SSL Check',
        meetType: 'VPS Emergency Rescue',
        requesterName: 'Imran K.',
        date: '2026-11-30',
        timeSlot: '18:00 – 18:30',
        timezone: 'UTC+6 (Dhaka)',
        platform: 'WhatsApp Call',
        status: 'Confirmed',
        createdAt: '2026-11-26T14:20:00.000Z',
        privateContact: 'hidden',
      },
    ],
    chatMessages: [
      {
        id: 'msg-1',
        roomId: 'client-desk',
        senderName: 'Freelancer Jishan',
        senderRole: 'Developer',
        body: 'Welcome to the Client & Collaboration Desk. Ask about web app builds, Fiverr/Upwork/Freelancer project scopes, or direct phone/WhatsApp support (01789020082).',
        createdAt: '2026-11-27T08:00:00.000Z',
      },
      {
        id: 'msg-2',
        roomId: 'dev-team-collab',
        senderName: 'Freelancer Jishan',
        senderRole: 'Developer',
        body: 'Team Dev Room is live for React/Vue/Vite PR reviews, Laravel/Express API integration syncs, and AI Vibe Coding sprints.',
        createdAt: '2026-11-27T08:05:00.000Z',
      },
      {
        id: 'msg-3',
        roomId: 'vps-panel-ops',
        senderName: 'Freelancer Jishan',
        senderRole: 'Developer',
        body: 'Drop your cPanel, aaPanel, CyberPanel, or CloudPanel server specs here for deployment checklists and zero-downtime migration help.',
        createdAt: '2026-11-27T08:10:00.000Z',
      },
    ],
    communityPosts: [
      {
        id: 'post-1',
        topicTag: 'VPS & Panels',
        title: 'CloudPanel vs CyberPanel for Laravel + React apps on a 4GB NVMe VPS?',
        authorName: 'Rafiul Hasan',
        authorRole: 'Developer',
        body: 'Running a Laravel 11 API with a React Vite frontend and MySQL 8 on a 4GB Ubuntu VPS. Which control panel leaves the cleanest memory headroom and easiest Node/PHP routing?',
        upvotes: 14,
        replies: [
          {
            id: 'rep-1',
            authorName: 'Freelancer Jishan',
            authorRole: 'Developer',
            body: 'If you want minimal panel RAM (~150MB) and pure Nginx + PHP-FPM + Node reverse proxy, go with CloudPanel on Debian/Ubuntu. If you rely heavily on LSCache page caching for high-concurrency PHP/WordPress sites, CyberPanel with OpenLiteSpeed shines.',
            createdAt: '2026-11-26T16:10:00.000Z',
          },
        ],
        createdAt: '2026-11-26T14:00:00.000Z',
      },
      {
        id: 'post-2',
        topicTag: 'AI Vibe Coding',
        title: 'Best workflow to harden an AI-generated MVP before client launch?',
        authorName: 'Nadia Karim',
        authorRole: 'Team Partner',
        body: 'Clients often bring rapid AI prototypes that look good visually but lack input validation, MySQL indexing, and proper VPS environment variables. Here is our 4-step checklist before going live.',
        upvotes: 19,
        replies: [],
        createdAt: '2026-11-25T11:30:00.000Z',
      },
    ],
    teamMembers: createInitialTeamMembers(),
    teamProjects: createInitialProjects(),
    workTasks: createInitialTasks(),
    adminCredentialHash: '',
  };
}

function loadStore(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    saveStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const fallback = createInitialStore();
    return {
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : fallback.reviews,
      meetings: Array.isArray(parsed.meetings) ? parsed.meetings : fallback.meetings,
      chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : fallback.chatMessages,
      communityPosts: Array.isArray(parsed.communityPosts)
        ? parsed.communityPosts
        : fallback.communityPosts,
      teamMembers:
        Array.isArray(parsed.teamMembers) && parsed.teamMembers.length > 0
          ? parsed.teamMembers
          : fallback.teamMembers,
      teamProjects:
        Array.isArray(parsed.teamProjects) && parsed.teamProjects.length > 0
          ? parsed.teamProjects
          : fallback.teamProjects,
      workTasks:
        Array.isArray(parsed.workTasks) && parsed.workTasks.length > 0
          ? parsed.workTasks
          : fallback.workTasks,
      adminCredentialHash:
        typeof parsed.adminCredentialHash === 'string' ? parsed.adminCredentialHash : '',
    };
  } catch {
    const initial = createInitialStore();
    saveStore(initial);
    return initial;
  }
}

function saveStore(store: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeSafeUrl(value: unknown): string {
  const raw = cleanString(value, 240);
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function parseSkillsInput(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((s) => cleanString(s, 32))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((s) => s.trim().slice(0, 32))
      .filter(Boolean)
      .slice(0, 12);
  }
  return [];
}

function toPublicMeeting(meeting: StoredMeeting): PublicMeeting {
  const { privateContact: _hidden, ...publicFields } = meeting;
  return publicFields;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  const store = loadStore();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const broadcast = (event: WsServerEvent) => {
    const serialized = JSON.stringify(event);
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serialized);
      }
    }
  };

  const broadcastPresence = () => {
    broadcast({
      type: 'presence:update',
      payload: { onlineCount: wss.clients.size },
    });
  };

  wss.on('connection', (socket) => {
    broadcastPresence();

    socket.on('close', () => {
      broadcastPresence();
    });

    socket.on('error', () => {
      broadcastPresence();
    });
  });

  const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    const rawToken = authHeader.slice('Bearer '.length).trim();
    if (!rawToken) {
      res.status(401).json({ error: 'Invalid session token.' });
      return;
    }
    const tokenHash = hashToken(rawToken);
    const session = activeSessions.get(tokenHash);
    if (!session || session.expiresAt < Date.now()) {
      if (session) activeSessions.delete(tokenHash);
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }
    const member = store.teamMembers.find((m) => m.id === session.memberId);
    if (!member) {
      activeSessions.delete(tokenHash);
      res.status(401).json({ error: 'Account not found.' });
      return;
    }
    req.authSession = session;
    req.authMember = member;
    next();
  };

  const requireAdmin = (req: AuthedRequest, res: Response, next: NextFunction) => {
    requireAuth(req, res, () => {
      if (req.authMember?.role !== 'admin') {
        res.status(403).json({ error: 'Admin permission required for this action.' });
        return;
      }
      next();
    });
  };

  // Bootstrap endpoint: returns current persisted public state
  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      reviews: store.reviews,
      meetings: store.meetings.map(toPublicMeeting),
      chatMessages: store.chatMessages.slice(-150),
      communityPosts: store.communityPosts,
      teamMembers: store.teamMembers.map(toPublicMember),
      teamProjects: store.teamProjects,
      workTasks: store.workTasks,
      adminConfigured: isAdminConfigured(store),
      onlineCount: wss.clients.size,
    });
  });

  // 1. Project Client Reviews & Comments
  app.post('/api/reviews', (req, res) => {
    const projectId = cleanString(req.body?.projectId, 80);
    const projectTitle = cleanString(req.body?.projectTitle, 140);
    const authorName = cleanString(req.body?.authorName, 80);
    const authorRole = cleanString(req.body?.authorRole, 80) || 'Verified Client';
    const company = cleanString(req.body?.company, 100) || 'Independent Client';
    const comment = cleanString(req.body?.comment, 1000);
    const rawRating = Number(req.body?.rating);

    if (!projectId || !projectTitle) {
      res.status(400).json({ error: 'Please select a project or engagement.' });
      return;
    }
    if (authorName.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!Number.isInteger(rawRating) || rawRating < 1 || rawRating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5.' });
      return;
    }
    if (comment.length < 10) {
      res.status(400).json({ error: 'Comment must be at least 10 characters.' });
      return;
    }

    const review: ProjectReview = {
      id: `rev-${crypto.randomUUID()}`,
      projectId,
      projectTitle,
      authorName,
      authorRole,
      company,
      rating: rawRating,
      comment,
      createdAt: new Date().toISOString(),
    };

    store.reviews = [review, ...store.reviews].slice(0, 200);
    saveStore(store);
    broadcast({ type: 'review:created', payload: review });
    res.status(201).json(review);
  });

  // 2. Collaboration & Discovery Meet Scheduling
  app.post('/api/meetings', (req, res) => {
    const title = cleanString(req.body?.title, 120);
    const requesterName = cleanString(req.body?.requesterName, 80);
    const privateContact = cleanString(req.body?.contactInfo, 120);
    const date = cleanString(req.body?.date, 20);
    const timeSlot = cleanString(req.body?.timeSlot, 40);
    const timezone = cleanString(req.body?.timezone, 60) || 'UTC+6 (Dhaka)';
    const meetType = req.body?.meetType as PublicMeeting['meetType'];
    const platform = req.body?.platform as PublicMeeting['platform'];

    if (title.length < 4) {
      res.status(400).json({ error: 'Please enter a meeting topic (at least 4 characters).' });
      return;
    }
    if (requesterName.length < 2) {
      res.status(400).json({ error: 'Please enter your name.' });
      return;
    }
    if (privateContact.length < 5) {
      res.status(400).json({ error: 'Please provide an email or phone number for confirmation.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Please choose a valid meeting date.' });
      return;
    }
    if (!timeSlot) {
      res.status(400).json({ error: 'Please select a time slot.' });
      return;
    }
    if (!VALID_MEET_TYPES.has(meetType)) {
      res.status(400).json({ error: 'Invalid meeting type.' });
      return;
    }
    if (!VALID_MEET_PLATFORMS.has(platform)) {
      res.status(400).json({ error: 'Invalid meeting platform.' });
      return;
    }

    const stored: StoredMeeting = {
      id: `meet-${crypto.randomUUID()}`,
      title,
      meetType,
      requesterName,
      date,
      timeSlot,
      timezone,
      platform,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      privateContact,
    };

    store.meetings = [stored, ...store.meetings].slice(0, 100);
    saveStore(store);

    const publicMeeting = toPublicMeeting(stored);
    broadcast({ type: 'meeting:created', payload: publicMeeting });
    res.status(201).json(publicMeeting);
  });

  // 3. Real-Time Client & Team Dev Chat
  app.post('/api/chat', (req, res) => {
    const roomId = req.body?.roomId as ChatRoomId;
    const senderName = cleanString(req.body?.senderName, 60);
    const senderRole = req.body?.senderRole as ParticipantRole;
    const body = cleanString(req.body?.body, 800);

    if (!VALID_ROOMS.has(roomId)) {
      res.status(400).json({ error: 'Invalid chat room.' });
      return;
    }
    if (senderName.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }
    if (!VALID_ROLES.has(senderRole)) {
      res.status(400).json({ error: 'Invalid participant role.' });
      return;
    }
    if (!body) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const msg: ChatMessage = {
      id: `msg-${crypto.randomUUID()}`,
      roomId,
      senderName,
      senderRole,
      body,
      createdAt: new Date().toISOString(),
    };

    store.chatMessages = [...store.chatMessages, msg].slice(-300);
    saveStore(store);
    broadcast({ type: 'chat:message', payload: msg });
    res.status(201).json(msg);
  });

  // 4. Community Threads, Replies & Upvotes
  app.post('/api/community', (req, res) => {
    const topicTag = req.body?.topicTag as CommunityPost['topicTag'];
    const title = cleanString(req.body?.title, 140);
    const authorName = cleanString(req.body?.authorName, 60);
    const authorRole = req.body?.authorRole as ParticipantRole;
    const body = cleanString(req.body?.body, 1500);

    if (!VALID_TOPIC_TAGS.has(topicTag)) {
      res.status(400).json({ error: 'Invalid community topic.' });
      return;
    }
    if (title.length < 5) {
      res.status(400).json({ error: 'Thread title must be at least 5 characters.' });
      return;
    }
    if (authorName.length < 2) {
      res.status(400).json({ error: 'Author name must be at least 2 characters.' });
      return;
    }
    if (!VALID_ROLES.has(authorRole)) {
      res.status(400).json({ error: 'Invalid participant role.' });
      return;
    }
    if (body.length < 10) {
      res.status(400).json({ error: 'Discussion body must be at least 10 characters.' });
      return;
    }

    const post: CommunityPost = {
      id: `post-${crypto.randomUUID()}`,
      topicTag,
      title,
      authorName,
      authorRole,
      body,
      upvotes: 1,
      replies: [],
      createdAt: new Date().toISOString(),
    };

    store.communityPosts = [post, ...store.communityPosts].slice(0, 150);
    saveStore(store);
    broadcast({ type: 'community:post_created', payload: post });
    res.status(201).json(post);
  });

  app.post('/api/community/:postId/replies', (req, res) => {
    const postId = cleanString(req.params.postId, 80);
    const authorName = cleanString(req.body?.authorName, 60);
    const authorRole = req.body?.authorRole as ParticipantRole;
    const body = cleanString(req.body?.body, 800);

    const post = store.communityPosts.find((p) => p.id === postId);
    if (!post) {
      res.status(404).json({ error: 'Discussion thread not found.' });
      return;
    }
    if (authorName.length < 2) {
      res.status(400).json({ error: 'Name must be at least 2 characters.' });
      return;
    }
    if (!VALID_ROLES.has(authorRole)) {
      res.status(400).json({ error: 'Invalid participant role.' });
      return;
    }
    if (body.length < 2) {
      res.status(400).json({ error: 'Reply cannot be empty.' });
      return;
    }

    const reply: CommunityReply = {
      id: `rep-${crypto.randomUUID()}`,
      authorName,
      authorRole,
      body,
      createdAt: new Date().toISOString(),
    };

    post.replies.push(reply);
    saveStore(store);
    broadcast({
      type: 'community:reply_created',
      payload: { postId: post.id, reply },
    });
    res.status(201).json(reply);
  });

  app.post('/api/community/:postId/upvote', (req, res) => {
    const postId = cleanString(req.params.postId, 80);
    const post = store.communityPosts.find((p) => p.id === postId);
    if (!post) {
      res.status(404).json({ error: 'Discussion thread not found.' });
      return;
    }
    post.upvotes += 1;
    saveStore(store);
    broadcast({
      type: 'community:post_upvoted',
      payload: { postId: post.id, upvotes: post.upvotes },
    });
    res.json({ postId: post.id, upvotes: post.upvotes });
  });

  // 5. Team Developer Accounts, Profiles, Admin Auth & Task/Project Management
  app.post('/api/team/register', (req, res) => {
    const name = cleanString(req.body?.name, 60);
    const email = cleanString(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const specialty = cleanString(req.body?.specialty, 80) || 'Full-Stack Web Developer';
    const bio = cleanString(req.body?.bio, 320);
    const skills = parseSkillsInput(req.body?.skills);
    const portfolioUrl = sanitizeSafeUrl(req.body?.portfolioUrl);
    const accentColor = VALID_ACCENTS.has(req.body?.accentColor)
      ? (req.body.accentColor as TeamMemberPublic['accentColor'])
      : 'cyan';

    if (name.length < 2) {
      res.status(400).json({ error: 'Developer name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    if (store.teamMembers.some((m) => m.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const newMember: StoredTeamAccount = {
      id: `dev-${crypto.randomUUID()}`,
      name,
      email,
      role: 'developer',
      specialty,
      skills: skills.length > 0 ? skills : ['React', 'Tailwind CSS', 'Node.js'],
      bio: bio || 'Team developer collaborating on web apps and VPS deployments.',
      availability: 'Available',
      portfolioUrl,
      accentColor,
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    store.teamMembers = [...store.teamMembers, newMember];
    saveStore(store);

    const token = createSession(newMember);
    broadcast({ type: 'team:member_updated', payload: toPublicMember(newMember) });
    res.status(201).json({
      token,
      profile: toProfileMember(newMember),
    });
  });

  app.post('/api/team/login', (req, res) => {
    const email = cleanString(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const member = store.teamMembers.find((m) => m.email === email && m.role === 'developer');
    if (!member || !member.passwordHash || !verifyPassword(password, member.passwordHash)) {
      res.status(401).json({ error: 'Invalid developer email or password.' });
      return;
    }

    const token = createSession(member);
    res.json({
      token,
      profile: toProfileMember(member),
    });
  });

  app.post('/api/team/admin-claim', (req, res) => {
    if (isAdminConfigured(store)) {
      res.status(409).json({ error: 'Admin password is already configured. Please sign in.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 6 and 128 characters.' });
      return;
    }

    store.adminCredentialHash = hashPassword(passcode);
    saveStore(store);

    const adminMember =
      store.teamMembers.find((m) => m.role === 'admin') ?? createInitialTeamMembers()[0];
    const token = createSession(adminMember);

    broadcast({ type: 'team:admin_configured', payload: { adminConfigured: true } });
    res.status(201).json({
      token,
      profile: toProfileMember(adminMember),
      adminConfigured: true,
    });
  });

  app.post('/api/team/admin-login', (req, res) => {
    if (!isAdminConfigured(store)) {
      res.status(400).json({ error: 'Admin password has not been set up yet.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode || !verifyAdminPasscode(passcode, store)) {
      res.status(401).json({ error: 'Invalid admin password.' });
      return;
    }

    const adminMember =
      store.teamMembers.find((m) => m.role === 'admin') ?? createInitialTeamMembers()[0];
    const token = createSession(adminMember);
    res.json({
      token,
      profile: toProfileMember(adminMember),
    });
  });

  app.post('/api/team/logout', (req: AuthedRequest, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const rawToken = authHeader.slice('Bearer '.length).trim();
      if (rawToken) activeSessions.delete(hashToken(rawToken));
    }
    res.json({ ok: true });
  });

  app.put('/api/team/profile', requireAuth, (req: AuthedRequest, res) => {
    const member = req.authMember!;
    const name = cleanString(req.body?.name, 60);
    const specialty = cleanString(req.body?.specialty, 80);
    const bio = cleanString(req.body?.bio, 320);
    const skills = parseSkillsInput(req.body?.skills);
    const availability = req.body?.availability as DeveloperAvailability;
    const portfolioUrl = sanitizeSafeUrl(req.body?.portfolioUrl);
    const accentColor = req.body?.accentColor as TeamMemberPublic['accentColor'];

    if (name.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }
    if (specialty.length < 2) {
      res.status(400).json({ error: 'Specialty must be at least 2 characters.' });
      return;
    }
    if (availability && !VALID_AVAILABILITY.has(availability)) {
      res.status(400).json({ error: 'Invalid availability status.' });
      return;
    }

    member.name = name;
    member.specialty = specialty;
    member.bio = bio;
    if (skills.length > 0) member.skills = skills;
    if (availability && VALID_AVAILABILITY.has(availability)) {
      member.availability = availability;
    }
    member.portfolioUrl = portfolioUrl;
    if (accentColor && VALID_ACCENTS.has(accentColor)) {
      member.accentColor = accentColor;
    }
    member.updatedAt = new Date().toISOString();

    // Sync assignedToName on existing tasks for this member
    for (const task of store.workTasks) {
      if (task.assignedToId === member.id) {
        task.assignedToName = member.name;
      }
    }

    saveStore(store);
    broadcast({ type: 'team:member_updated', payload: toPublicMember(member) });
    res.json({ profile: toProfileMember(member) });
  });

  app.post('/api/team/projects', requireAdmin, (req: AuthedRequest, res) => {
    const title = cleanString(req.body?.title, 120);
    const category = req.body?.category as TaskCategory;
    const clientName = cleanString(req.body?.clientName, 80) || 'Internal / Client Build';
    const stack = cleanString(req.body?.stack, 120) || 'React · Node.js · CloudPanel';
    const deadline = cleanString(req.body?.deadline, 20) || '2026-12-30';

    if (title.length < 4) {
      res.status(400).json({ error: 'Project title must be at least 4 characters.' });
      return;
    }
    if (!VALID_TASK_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid project category.' });
      return;
    }

    const project: TeamProject = {
      id: `proj-${crypto.randomUUID()}`,
      title,
      category,
      clientName,
      stack,
      deadline,
      status: 'Active',
      createdBy: req.authMember!.name,
      createdAt: new Date().toISOString(),
    };

    store.teamProjects = [project, ...store.teamProjects].slice(0, 60);
    saveStore(store);
    broadcast({ type: 'team:project_created', payload: project });
    res.status(201).json(project);
  });

  app.post('/api/team/tasks', requireAdmin, (req: AuthedRequest, res) => {
    const projectId = cleanString(req.body?.projectId, 80);
    const title = cleanString(req.body?.title, 140);
    const description = cleanString(req.body?.description, 800);
    const category = req.body?.category as TaskCategory;
    const priority = req.body?.priority as TaskPriority;
    const assignedToId = cleanString(req.body?.assignedToId, 80) || 'unassigned';
    const adminNote = cleanString(req.body?.adminNote, 500);
    const dueDate = cleanString(req.body?.dueDate, 20) || '2026-12-15';

    const project = store.teamProjects.find((p) => p.id === projectId) ?? store.teamProjects[0];
    if (!project) {
      res.status(400).json({ error: 'Please create a project first.' });
      return;
    }
    if (title.length < 4) {
      res.status(400).json({ error: 'Task title must be at least 4 characters.' });
      return;
    }
    if (!VALID_TASK_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid task category.' });
      return;
    }
    if (!VALID_TASK_PRIORITIES.has(priority)) {
      res.status(400).json({ error: 'Invalid priority level.' });
      return;
    }

    const assignee = store.teamMembers.find((m) => m.id === assignedToId);
    const now = new Date().toISOString();

    const task: WorkTask = {
      id: `task-${crypto.randomUUID()}`,
      projectId: project.id,
      projectTitle: project.title,
      title,
      description: description || 'Follow project specification and push update to staging.',
      category,
      priority,
      status: 'Todo',
      assignedToId: assignee ? assignee.id : 'unassigned',
      assignedToName: assignee ? assignee.name : 'Open for Team Dev',
      adminNote,
      dueDate,
      notes: [],
      createdAt: now,
      updatedAt: now,
    };

    store.workTasks = [task, ...store.workTasks].slice(0, 150);
    saveStore(store);
    broadcast({ type: 'team:task_created', payload: task });
    res.status(201).json(task);
  });

  app.patch('/api/team/tasks/:taskId', requireAuth, (req: AuthedRequest, res) => {
    const member = req.authMember!;
    const taskId = cleanString(req.params.taskId, 80);
    const task = store.workTasks.find((t) => t.id === taskId);

    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }

    const isAdmin = member.role === 'admin';
    const canDevUpdateStatus =
      task.assignedToId === member.id || task.assignedToId === 'unassigned';

    if (!isAdmin && !canDevUpdateStatus) {
      res.status(403).json({
        error: 'Only the assigned developer or admin can update this task.',
      });
      return;
    }

    if (req.body?.status !== undefined) {
      const nextStatus = req.body.status as TaskStatus;
      if (!VALID_TASK_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Invalid task status.' });
        return;
      }
      task.status = nextStatus;
      if (!isAdmin && task.assignedToId === 'unassigned' && nextStatus !== 'Todo') {
        task.assignedToId = member.id;
        task.assignedToName = member.name;
      }
    }

    if (isAdmin) {
      if (req.body?.adminNote !== undefined) {
        task.adminNote = cleanString(req.body.adminNote, 500);
      }
      if (req.body?.priority !== undefined && VALID_TASK_PRIORITIES.has(req.body.priority)) {
        task.priority = req.body.priority as TaskPriority;
      }
      if (req.body?.category !== undefined && VALID_TASK_CATEGORIES.has(req.body.category)) {
        task.category = req.body.category as TaskCategory;
      }
      if (req.body?.assignedToId !== undefined) {
        const nextId = cleanString(req.body.assignedToId, 80) || 'unassigned';
        const assignee = store.teamMembers.find((m) => m.id === nextId);
        task.assignedToId = assignee ? assignee.id : 'unassigned';
        task.assignedToName = assignee ? assignee.name : 'Open for Team Dev';
      }
    }

    task.updatedAt = new Date().toISOString();
    saveStore(store);
    broadcast({ type: 'team:task_updated', payload: task });
    res.json(task);
  });

  app.post('/api/team/tasks/:taskId/notes', requireAuth, (req: AuthedRequest, res) => {
    const member = req.authMember!;
    const taskId = cleanString(req.params.taskId, 80);
    const body = cleanString(req.body?.body, 600);
    const task = store.workTasks.find((t) => t.id === taskId);

    if (!task) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    if (body.length < 2) {
      res.status(400).json({ error: 'Note cannot be empty.' });
      return;
    }

    const note: TaskNote = {
      id: `tnote-${crypto.randomUUID()}`,
      authorId: member.id,
      authorName: member.name,
      authorRole: member.role,
      body,
      createdAt: new Date().toISOString(),
    };

    task.notes = [...task.notes, note];
    task.updatedAt = new Date().toISOString();
    saveStore(store);
    broadcast({ type: 'team:task_updated', payload: task });
    res.status(201).json(task);
  });

  app.delete('/api/team/tasks/:taskId', requireAdmin, (req: AuthedRequest, res) => {
    const taskId = cleanString(req.params.taskId, 80);
    const exists = store.workTasks.some((t) => t.id === taskId);
    if (!exists) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    store.workTasks = store.workTasks.filter((t) => t.id !== taskId);
    saveStore(store);
    broadcast({ type: 'team:task_deleted', payload: { taskId } });
    res.json({ taskId });
  });

  // Mount Vite middleware in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true' ? { server } : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
