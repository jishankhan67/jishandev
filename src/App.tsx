import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Braces,
  Check,
  Cloud,
  Code2,
  Copy,
  Cpu,
  Database,
  Eye,
  FileCode2,
  Flame,
  FolderOpen,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  LayoutGrid,
  Mail,
  Palette,
  Phone,
  Rocket,
  Send,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
  Wrench,
  Zap,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { CollaborationHub } from './components/CollaborationHub';
import { PlatformCatalog } from './components/PlatformCatalog';
import { TeamDevPortal } from './components/TeamDevPortal';
import { MagicCard, type MagicAccent } from './components/MagicCard';
import {
  FiverrIcon,
  FreelancerIcon,
  MarketplaceStrip,
  UpworkIcon,
} from './components/MarketplaceIcons';
import {
  CASE_STUDIES,
  ENGAGEMENT_PLANS,
  HERO_METRICS,
  PANEL_SPECS,
  PLATFORM_TYPES,
  SERVICES,
  STACK_CATEGORIES,
  TESTIMONIALS,
  TICKER_ITEMS,
  type CaseStudy,
  type PanelSpec,
  type PlatformType,
  type ServiceCategory,
  type ServiceItem,
} from './data/portfolioData';
import type {
  ChatMessage,
  ChatRoomId,
  CollaborationBootstrap,
  CommunityPost,
  ParticipantRole,
  ProjectReview,
  PublicMeeting,
  TeamMemberProfile,
  TeamMemberPublic,
  TeamProject,
  WorkTask,
  WsServerEvent,
} from './types/collaboration';

type ProjectFilter = 'all' | 'web-apps' | 'vps-panels' | 'ai-vibe';

const SERVICE_ACCENT: Record<
  Exclude<ServiceCategory, 'all'>,
  { magic: MagicAccent; text: string; btnBg: string }
> = {
  'web-dev': {
    magic: 'sky',
    text: 'text-sky-300',
    btnBg: 'bg-sky-500/15 border-sky-400/40 text-sky-200 hover:bg-sky-400 hover:text-slate-950',
  },
  'vps-panels': {
    magic: 'cyan',
    text: 'text-cyan-300',
    btnBg: 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200 hover:bg-cyan-400 hover:text-slate-950',
  },
  'ai-vibe': {
    magic: 'indigo',
    text: 'text-indigo-300',
    btnBg: 'bg-indigo-500/15 border-indigo-400/40 text-indigo-200 hover:bg-indigo-400 hover:text-slate-950',
  },
  'growth-security': {
    magic: 'emerald',
    text: 'text-emerald-300',
    btnBg: 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 hover:bg-emerald-400 hover:text-slate-950',
  },
};

const SERVICE_FILTER_TABS: {
  id: ServiceCategory;
  label: string;
  Icon: typeof LayoutGrid;
  activeBg: string;
  iconColor: string;
}[] = [
  {
    id: 'all',
    label: 'All Services',
    Icon: LayoutGrid,
    activeBg: 'bg-gradient-to-r from-sky-400 to-blue-500',
    iconColor: 'text-sky-400',
  },
  {
    id: 'web-dev',
    label: 'Web Apps',
    Icon: Code2,
    activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-500',
    iconColor: 'text-cyan-400',
  },
  {
    id: 'vps-panels',
    label: 'VPS & Panels',
    Icon: Server,
    activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'ai-vibe',
    label: 'AI Vibe Coding',
    Icon: Sparkles,
    activeBg: 'bg-gradient-to-r from-indigo-400 to-violet-500',
    iconColor: 'text-indigo-400',
  },
  {
    id: 'growth-security',
    label: 'Security & Care',
    Icon: ShieldCheck,
    activeBg: 'bg-gradient-to-r from-amber-400 to-orange-500',
    iconColor: 'text-amber-400',
  },
];

const PROJECT_FILTER_TABS: {
  id: ProjectFilter;
  label: string;
  Icon: typeof LayoutGrid;
  activeBg: string;
  iconColor: string;
}[] = [
  {
    id: 'all',
    label: 'All Projects',
    Icon: LayoutGrid,
    activeBg: 'bg-gradient-to-r from-sky-400 to-blue-500',
    iconColor: 'text-sky-400',
  },
  {
    id: 'web-apps',
    label: 'Full-Stack Apps',
    Icon: Code2,
    activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-500',
    iconColor: 'text-cyan-400',
  },
  {
    id: 'vps-panels',
    label: 'VPS & Panel Ops',
    Icon: Server,
    activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'ai-vibe',
    label: 'AI Vibe Coding',
    Icon: Sparkles,
    activeBg: 'bg-gradient-to-r from-indigo-400 to-violet-500',
    iconColor: 'text-indigo-400',
  },
];

const PANEL_STYLE_MAP: Record<
  PanelSpec['id'],
  {
    Icon: typeof Cloud;
    iconColor: string;
    activeBorder: string;
    ctaBg: string;
    magic: MagicAccent;
  }
> = {
  cloudpanel: {
    Icon: Cloud,
    iconColor: 'text-sky-400',
    activeBorder: 'bg-[#0D2147] border-sky-400 shadow-lg shadow-sky-950/45',
    ctaBg: 'bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 hover:brightness-110',
    magic: 'sky',
  },
  cyberpanel: {
    Icon: Zap,
    iconColor: 'text-cyan-400',
    activeBorder: 'bg-[#0D2147] border-cyan-400 shadow-lg shadow-cyan-950/45',
    ctaBg: 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 hover:brightness-110',
    magic: 'cyan',
  },
  aapanel: {
    Icon: Cpu,
    iconColor: 'text-emerald-400',
    activeBorder: 'bg-[#0D2147] border-emerald-400 shadow-lg shadow-emerald-950/45',
    ctaBg: 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 hover:brightness-110',
    magic: 'emerald',
  },
  cpanel: {
    Icon: HardDrive,
    iconColor: 'text-amber-400',
    activeBorder: 'bg-[#0D2147] border-amber-400 shadow-lg shadow-amber-950/45',
    ctaBg: 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110',
    magic: 'amber',
  },
  'raw-vps': {
    Icon: Terminal,
    iconColor: 'text-indigo-400',
    activeBorder: 'bg-[#0D2147] border-indigo-400 shadow-lg shadow-indigo-950/45',
    ctaBg: 'bg-gradient-to-r from-indigo-400 to-violet-500 text-slate-950 hover:brightness-110',
    magic: 'indigo',
  },
};

type StackFilter = 'all' | 'frontend' | 'backend' | 'vibe-ai' | 'panels-vps';

const STACK_FILTER_TABS: {
  id: StackFilter;
  label: string;
  Icon: typeof LayoutGrid;
  activeBg: string;
  iconColor: string;
}[] = [
  {
    id: 'all',
    label: 'All Stack',
    Icon: LayoutGrid,
    activeBg: 'bg-gradient-to-r from-sky-400 to-blue-500',
    iconColor: 'text-sky-400',
  },
  {
    id: 'frontend',
    label: 'Frontend',
    Icon: Palette,
    activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-500',
    iconColor: 'text-cyan-400',
  },
  {
    id: 'backend',
    label: 'Backend & DB',
    Icon: Database,
    activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'vibe-ai',
    label: 'AI Vibe Coding',
    Icon: Sparkles,
    activeBg: 'bg-gradient-to-r from-indigo-400 to-violet-500',
    iconColor: 'text-indigo-400',
  },
  {
    id: 'panels-vps',
    label: 'VPS & Panels',
    Icon: Server,
    activeBg: 'bg-gradient-to-r from-amber-400 to-orange-500',
    iconColor: 'text-amber-400',
  },
];

const STACK_CATEGORY_STYLE: Record<
  Exclude<StackFilter, 'all'>,
  {
    Icon: typeof Palette;
    magic: MagicAccent;
    numTone: string;
    iconBox: string;
  }
> = {
  frontend: {
    Icon: Palette,
    magic: 'sky',
    numTone: 'text-sky-300',
    iconBox: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
  },
  backend: {
    Icon: Database,
    magic: 'emerald',
    numTone: 'text-emerald-300',
    iconBox: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
  },
  'vibe-ai': {
    Icon: Sparkles,
    magic: 'indigo',
    numTone: 'text-indigo-300',
    iconBox: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300',
  },
  'panels-vps': {
    Icon: Server,
    magic: 'cyan',
    numTone: 'text-cyan-300',
    iconBox: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
  },
};

const TECH_ITEM_STYLE: Record<
  string,
  {
    Icon: typeof Code2;
    badge: string;
    titleColor: string;
    activeRow: string;
    pillBtn: string;
  }
> = {
  'HTML5 & CSS3': {
    Icon: FileCode2,
    badge: 'bg-orange-500/15 border-orange-400/35 text-orange-300',
    titleColor: 'text-orange-200',
    activeRow: 'bg-orange-500/12 border-orange-400/50',
    pillBtn: 'bg-gradient-to-r from-orange-400 to-amber-400 text-slate-950',
  },
  'Tailwind CSS': {
    Icon: Palette,
    badge: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
    titleColor: 'text-sky-200',
    activeRow: 'bg-sky-500/12 border-sky-400/50',
    pillBtn: 'bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950',
  },
  'Bootstrap 5': {
    Icon: Blocks,
    badge: 'bg-violet-500/15 border-violet-400/35 text-violet-300',
    titleColor: 'text-violet-200',
    activeRow: 'bg-violet-500/12 border-violet-400/50',
    pillBtn: 'bg-gradient-to-r from-violet-400 to-indigo-400 text-slate-950',
  },
  'React.js': {
    Icon: Layers,
    badge: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
    titleColor: 'text-cyan-200',
    activeRow: 'bg-cyan-500/12 border-cyan-400/50',
    pillBtn: 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950',
  },
  'Vue.js': {
    Icon: Code2,
    badge: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
    titleColor: 'text-emerald-200',
    activeRow: 'bg-emerald-500/12 border-emerald-400/50',
    pillBtn: 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950',
  },
  'Vite.js': {
    Icon: Zap,
    badge: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
    titleColor: 'text-amber-200',
    activeRow: 'bg-amber-500/12 border-amber-400/50',
    pillBtn: 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950',
  },
  'Laravel & PHP': {
    Icon: Flame,
    badge: 'bg-rose-500/15 border-rose-400/35 text-rose-300',
    titleColor: 'text-rose-200',
    activeRow: 'bg-rose-500/12 border-rose-400/50',
    pillBtn: 'bg-gradient-to-r from-rose-400 to-pink-400 text-slate-950',
  },
  'Node.js & Express.js': {
    Icon: Server,
    badge: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
    titleColor: 'text-emerald-200',
    activeRow: 'bg-emerald-500/12 border-emerald-400/50',
    pillBtn: 'bg-gradient-to-r from-emerald-400 to-green-400 text-slate-950',
  },
  MySQL: {
    Icon: Database,
    badge: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
    titleColor: 'text-sky-200',
    activeRow: 'bg-sky-500/12 border-sky-400/50',
    pillBtn: 'bg-gradient-to-r from-sky-400 to-blue-400 text-slate-950',
  },
  Python: {
    Icon: Terminal,
    badge: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
    titleColor: 'text-amber-200',
    activeRow: 'bg-amber-500/12 border-amber-400/50',
    pillBtn: 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950',
  },
  Ruby: {
    Icon: Braces,
    badge: 'bg-pink-500/15 border-pink-400/35 text-pink-300',
    titleColor: 'text-pink-200',
    activeRow: 'bg-pink-500/12 border-pink-400/50',
    pillBtn: 'bg-gradient-to-r from-pink-400 to-rose-400 text-slate-950',
  },
  'AI Vibe Coding': {
    Icon: Sparkles,
    badge: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300',
    titleColor: 'text-indigo-200',
    activeRow: 'bg-indigo-500/12 border-indigo-400/50',
    pillBtn: 'bg-gradient-to-r from-indigo-400 to-violet-400 text-slate-950',
  },
  'Code Rescue & Refactoring': {
    Icon: Wrench,
    badge: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
    titleColor: 'text-amber-200',
    activeRow: 'bg-amber-500/12 border-amber-400/50',
    pillBtn: 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950',
  },
  'Workflow Automation': {
    Icon: Workflow,
    badge: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
    titleColor: 'text-cyan-200',
    activeRow: 'bg-cyan-500/12 border-cyan-400/50',
    pillBtn: 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950',
  },
  'Git & CI Pipelines': {
    Icon: GitBranch,
    badge: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
    titleColor: 'text-emerald-200',
    activeRow: 'bg-emerald-500/12 border-emerald-400/50',
    pillBtn: 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950',
  },
  'cPanel & WHM': {
    Icon: HardDrive,
    badge: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
    titleColor: 'text-amber-200',
    activeRow: 'bg-amber-500/12 border-amber-400/50',
    pillBtn: 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950',
  },
  aaPanel: {
    Icon: Cpu,
    badge: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300',
    titleColor: 'text-emerald-200',
    activeRow: 'bg-emerald-500/12 border-emerald-400/50',
    pillBtn: 'bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950',
  },
  CyberPanel: {
    Icon: Zap,
    badge: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
    titleColor: 'text-cyan-200',
    activeRow: 'bg-cyan-500/12 border-cyan-400/50',
    pillBtn: 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950',
  },
  CloudPanel: {
    Icon: Cloud,
    badge: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
    titleColor: 'text-sky-200',
    activeRow: 'bg-sky-500/12 border-sky-400/50',
    pillBtn: 'bg-gradient-to-r from-sky-400 to-blue-400 text-slate-950',
  },
  'VPS Server Management': {
    Icon: Globe,
    badge: 'bg-indigo-500/15 border-indigo-400/35 text-indigo-300',
    titleColor: 'text-indigo-200',
    activeRow: 'bg-indigo-500/12 border-indigo-400/50',
    pillBtn: 'bg-gradient-to-r from-indigo-400 to-violet-400 text-slate-950',
  },
};

const PROJECT_ACCENT: Record<CaseStudy['category'], { magic: MagicAccent; text: string }> = {
  'web-apps': { magic: 'sky', text: 'text-sky-300' },
  'vps-panels': { magic: 'cyan', text: 'text-cyan-300' },
  'ai-vibe': { magic: 'indigo', text: 'text-indigo-300' },
};

const PLAN_ACCENTS: {
  magic: MagicAccent;
  text: string;
  ctaBg: string;
  Icon: typeof Zap;
}[] = [
  {
    magic: 'sky',
    text: 'text-sky-300',
    ctaBg: 'bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 hover:brightness-110',
    Icon: Zap,
  },
  {
    magic: 'indigo',
    text: 'text-indigo-300',
    ctaBg: 'bg-gradient-to-r from-indigo-400 to-violet-500 text-slate-950 hover:brightness-110',
    Icon: Layers,
  },
  {
    magic: 'cyan',
    text: 'text-cyan-300',
    ctaBg: 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 hover:brightness-110',
    Icon: Sparkles,
  },
  {
    magic: 'emerald',
    text: 'text-emerald-300',
    ctaBg: 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 hover:brightness-110',
    Icon: ShieldCheck,
  },
];

const HERO_KPI_TONES = [
  'text-sky-300',
  'text-cyan-300',
  'text-indigo-300',
  'text-emerald-300',
];

interface InquiryFormState {
  name: string;
  email: string;
  serviceId: string;
  platformType: string;
  panelPreference: string;
  budget: string;
  message: string;
}

export default function App() {
  const [serviceFilter, setServiceFilter] = useState<ServiceCategory>('all');
  const [stackFilter, setStackFilter] = useState<StackFilter>('all');
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all');
  const [activePanelId, setActivePanelId] = useState<PanelSpec['id']>('cloudpanel');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  const [activeCaseStudy, setActiveCaseStudy] = useState<CaseStudy | null>(null);
  const [activeServiceModal, setActiveServiceModal] = useState<ServiceItem | null>(null);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Real-time collaboration & Team Dev Portal state synced with Express + WebSocket server
  const [reviews, setReviews] = useState<ProjectReview[]>([]);
  const [meetings, setMeetings] = useState<PublicMeeting[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberPublic[]>([]);
  const [teamProjects, setTeamProjects] = useState<TeamProject[]>([]);
  const [workTasks, setWorkTasks] = useState<WorkTask[]>([]);
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [currentUser, setCurrentUser] = useState<TeamMemberProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);

  const [formState, setFormState] = useState<InquiryFormState>({
    name: '',
    email: '',
    serviceId: 'fullstack-webapps',
    platformType: 'E-Commerce & Multi-Vendor Stores',
    panelPreference: 'CloudPanel',
    budget: '$500 – $1,500',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof InquiryFormState, string>>
  >({});
  const [submittedBrief, setSubmittedBrief] = useState<InquiryFormState | null>(null);

  const contactSectionRef = useRef<HTMLElement | null>(null);

  const syncBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) return;
      const data = (await res.json()) as CollaborationBootstrap;
      setReviews(data.reviews);
      setMeetings(data.meetings);
      setChatMessages(data.chatMessages);
      setCommunityPosts(data.communityPosts);
      setTeamMembers(data.teamMembers ?? []);
      setTeamProjects(data.teamProjects ?? []);
      setWorkTasks(data.workTasks ?? []);
      setAdminConfigured(Boolean(data.adminConfigured));
      setOnlineCount(data.onlineCount);
    } catch {
      // Initial sync retry handled on reconnect
    }
  }, []);

  useEffect(() => {
    void syncBootstrap();

    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let closedByCleanup = false;

    const connectWs = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      socket = new WebSocket(wsUrl);

      socket.onopen = () => {
        setWsConnected(true);
        void syncBootstrap();
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as WsServerEvent;
          switch (parsed.type) {
            case 'presence:update':
              setOnlineCount(parsed.payload.onlineCount);
              break;
            case 'review:created':
              setReviews((prev) =>
                prev.some((item) => item.id === parsed.payload.id)
                  ? prev
                  : [parsed.payload, ...prev]
              );
              break;
            case 'meeting:created':
              setMeetings((prev) =>
                prev.some((item) => item.id === parsed.payload.id)
                  ? prev
                  : [parsed.payload, ...prev]
              );
              break;
            case 'chat:message':
              setChatMessages((prev) =>
                prev.some((item) => item.id === parsed.payload.id)
                  ? prev
                  : [...prev, parsed.payload]
              );
              break;
            case 'community:post_created':
              setCommunityPosts((prev) =>
                prev.some((item) => item.id === parsed.payload.id)
                  ? prev
                  : [parsed.payload, ...prev]
              );
              break;
            case 'community:reply_created':
              setCommunityPosts((prev) =>
                prev.map((post) => {
                  if (post.id !== parsed.payload.postId) return post;
                  if (post.replies.some((r) => r.id === parsed.payload.reply.id)) {
                    return post;
                  }
                  return {
                    ...post,
                    replies: [...post.replies, parsed.payload.reply],
                  };
                })
              );
              break;
            case 'community:post_upvoted':
              setCommunityPosts((prev) =>
                prev.map((post) =>
                  post.id === parsed.payload.postId
                    ? { ...post, upvotes: parsed.payload.upvotes }
                    : post
                )
              );
              break;
            case 'team:member_updated':
              setTeamMembers((prev) => {
                const exists = prev.some((m) => m.id === parsed.payload.id);
                return exists
                  ? prev.map((m) => (m.id === parsed.payload.id ? parsed.payload : m))
                  : [parsed.payload, ...prev];
              });
              break;
            case 'team:project_created':
              setTeamProjects((prev) =>
                prev.some((p) => p.id === parsed.payload.id) ? prev : [parsed.payload, ...prev]
              );
              break;
            case 'team:task_created':
              setWorkTasks((prev) =>
                prev.some((t) => t.id === parsed.payload.id) ? prev : [parsed.payload, ...prev]
              );
              break;
            case 'team:task_updated':
              setWorkTasks((prev) =>
                prev.map((t) => (t.id === parsed.payload.id ? parsed.payload : t))
              );
              break;
            case 'team:task_deleted':
              setWorkTasks((prev) => prev.filter((t) => t.id !== parsed.payload.taskId));
              break;
            case 'team:admin_configured':
              setAdminConfigured(parsed.payload.adminConfigured);
              break;
          }
        } catch {
          // Ignore malformed frame
        }
      };

      socket.onclose = () => {
        setWsConnected(false);
        if (!closedByCleanup) {
          reconnectTimer = window.setTimeout(connectWs, 2500);
        }
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connectWs();

    return () => {
      closedByCleanup = true;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      socket?.close();
    };
  }, [syncBootstrap]);

  const postJson = async <T,>(url: string, payload: unknown): Promise<T> => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(typeof data?.error === 'string' ? data.error : 'Request failed');
    }
    return data as T;
  };

  const handleCreateReview = async (payload: {
    projectId: string;
    projectTitle: string;
    authorName: string;
    authorRole: string;
    company: string;
    rating: number;
    comment: string;
  }) => {
    const created = await postJson<ProjectReview>('/api/reviews', payload);
    setReviews((prev) => (prev.some((r) => r.id === created.id) ? prev : [created, ...prev]));
  };

  const handleCreateMeeting = async (payload: {
    title: string;
    meetType: PublicMeeting['meetType'];
    requesterName: string;
    contactInfo: string;
    date: string;
    timeSlot: string;
    timezone: string;
    platform: PublicMeeting['platform'];
  }) => {
    const created = await postJson<PublicMeeting>('/api/meetings', payload);
    setMeetings((prev) => (prev.some((m) => m.id === created.id) ? prev : [created, ...prev]));
  };

  const handleSendChat = async (payload: {
    roomId: ChatRoomId;
    senderName: string;
    senderRole: ParticipantRole;
    body: string;
  }) => {
    const created = await postJson<ChatMessage>('/api/chat', payload);
    setChatMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
  };

  const handleCreatePost = async (payload: {
    topicTag: CommunityPost['topicTag'];
    title: string;
    authorName: string;
    authorRole: ParticipantRole;
    body: string;
  }) => {
    const created = await postJson<CommunityPost>('/api/community', payload);
    setCommunityPosts((prev) =>
      prev.some((p) => p.id === created.id) ? prev : [created, ...prev]
    );
  };

  const handleCreateReply = async (
    postId: string,
    payload: {
      authorName: string;
      authorRole: ParticipantRole;
      body: string;
    }
  ) => {
    const created = await postJson<CommunityPost['replies'][number]>(
      `/api/community/${encodeURIComponent(postId)}/replies`,
      payload
    );
    setCommunityPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        if (post.replies.some((r) => r.id === created.id)) return post;
        return { ...post, replies: [...post.replies, created] };
      })
    );
  };

  const handleUpvotePost = async (postId: string) => {
    const updated = await postJson<{ postId: string; upvotes: number }>(
      `/api/community/${encodeURIComponent(postId)}/upvote`,
      {}
    );
    setCommunityPosts((prev) =>
      prev.map((post) =>
        post.id === updated.postId ? { ...post, upvotes: updated.upvotes } : post
      )
    );
  };

  const handleTeamAuthSuccess = (token: string, profile: TeamMemberProfile) => {
    setAuthToken(token);
    setCurrentUser(profile);
    if (profile.role === 'admin') {
      setAdminConfigured(true);
    }
    setTeamMembers((prev) => {
      const publicCopy: TeamMemberPublic = {
        id: profile.id,
        name: profile.name,
        role: profile.role,
        specialty: profile.specialty,
        skills: profile.skills,
        bio: profile.bio,
        availability: profile.availability,
        portfolioUrl: profile.portfolioUrl,
        accentColor: profile.accentColor,
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt,
      };
      const exists = prev.some((m) => m.id === profile.id);
      return exists ? prev.map((m) => (m.id === profile.id ? publicCopy : m)) : [publicCopy, ...prev];
    });
  };

  const handleTeamLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/team/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    setAuthToken(null);
    setCurrentUser(null);
  };

  const handleProfileUpdated = (profile: TeamMemberProfile) => {
    setCurrentUser(profile);
    setTeamMembers((prev) =>
      prev.map((m) =>
        m.id === profile.id
          ? {
              id: profile.id,
              name: profile.name,
              role: profile.role,
              specialty: profile.specialty,
              skills: profile.skills,
              bio: profile.bio,
              availability: profile.availability,
              portfolioUrl: profile.portfolioUrl,
              accentColor: profile.accentColor,
              createdAt: profile.createdAt,
              updatedAt: profile.updatedAt,
            }
          : m
      )
    );
  };

  const handleProjectCreated = (project: TeamProject) => {
    setTeamProjects((prev) =>
      prev.some((p) => p.id === project.id) ? prev : [project, ...prev]
    );
  };

  const handleTaskCreated = (task: WorkTask) => {
    setWorkTasks((prev) => (prev.some((t) => t.id === task.id) ? prev : [task, ...prev]));
  };

  const handleTaskUpdated = (task: WorkTask) => {
    setWorkTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
  };

  const handleTaskDeleted = (taskId: string) => {
    setWorkTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const filteredServices = useMemo(() => {
    if (serviceFilter === 'all') return SERVICES;
    return SERVICES.filter((item) => item.category === serviceFilter);
  }, [serviceFilter]);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return CASE_STUDIES;
    return CASE_STUDIES.filter((item) => item.category === projectFilter);
  }, [projectFilter]);

  const activePanel = useMemo(
    () => PANEL_SPECS.find((p) => p.id === activePanelId) ?? PANEL_SPECS[0],
    [activePanelId]
  );

  const scrollToContact = () => {
    contactSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePrefillInquiry = (updates: Partial<InquiryFormState>) => {
    setFormState((prev) => ({ ...prev, ...updates }));
    setSubmittedBrief(null);
    setFormErrors({});
    scrollToContact();
  };

  const handleSelectPlatformType = (platform: PlatformType) => {
    handlePrefillInquiry({
      serviceId: 'fullstack-webapps',
      platformType: platform.title,
      message: `Hi Jishan, I want to build a ${platform.title} (${platform.recommendedStack}) deployed on ${platform.recommendedPanel}.`,
    });
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('frelancerjishan@gmail.com');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText('01789020082');
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2400);
    } catch {
      setCopiedPhone(false);
    }
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Partial<Record<keyof InquiryFormState, string>> = {};

    if (!formState.name.trim()) {
      errors.name = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (formState.message.trim().length < 15) {
      errors.message = 'Please share a brief summary (at least 15 characters).';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSubmittedBrief({ ...formState });
  };

  const selectedServiceObject = SERVICES.find((s) => s.id === formState.serviceId);

  const buildMailtoHref = (brief: InquiryFormState) => {
    const svcTitle = SERVICES.find((s) => s.id === brief.serviceId)?.title ?? brief.serviceId;
    const subject = encodeURIComponent(
      `Project Inquiry: ${brief.platformType} — ${svcTitle} (${brief.name})`
    );
    const body = encodeURIComponent(
      `Name: ${brief.name}\nEmail: ${brief.email}\nWebsite / App Type: ${brief.platformType}\nService: ${svcTitle}\nHosting / Panel: ${brief.panelPreference}\nEstimated Budget: ${brief.budget}\n\nProject Brief:\n${brief.message}`
    );
    return `mailto:frelancerjishan@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen navy-sky-canvas text-slate-100 flex flex-col">
        <Navbar onStartProject={scrollToContact} />

        <main className="flex-1">
          {/* Deep Navy & Sky Blue Hero Split Section */}
          <section className="relative overflow-hidden text-slate-100 border-b border-sky-400/15">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-sky-500/15 blur-3xl animate-sky-ambient"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-10 right-0 w-[440px] h-[440px] rounded-full bg-indigo-500/12 blur-3xl animate-sky-ambient"
            />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-18 lg:pb-20">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                {/* Left Column: Editorial Proposition */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6 flex flex-col justify-between py-2"
                >
                  <div>
                    <p className="text-sm font-medium text-sky-300 tracking-wide">
                      Full-Stack Web Developer · AI Vibe Coder · VPS Server Architect
                    </p>

                    <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-white text-balance">
                      Any web application built fast and{' '}
                      <span className="sky-gradient-text">deployed cleanly on your VPS.</span>
                    </h1>

                    <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl tracking-wide">
                      I am Freelancer Jishan — crafting e-commerce stores, business inventory & POS
                      systems, crypto portals, news magazines, streaming downloaders, social chat
                      platforms, movie hubs, portfolios, and blogs using React, Vue, Vite, Laravel,
                      PHP, MySQL, Node.js, Express, Python, Ruby, and cPanel to CloudPanel VPS
                      deployment.
                    </p>

                    {/* Active Freelance Marketplaces */}
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs sm:text-sm text-slate-300">
                      <span className="font-semibold text-white">Active on:</span>
                      <button
                        type="button"
                        onClick={() =>
                          handlePrefillInquiry({
                            message:
                              'Hi Jishan, I found you via Fiverr and would like to discuss a project.',
                          })
                        }
                        className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        <FiverrIcon className="w-5 h-5" />
                        <span>Fiverr</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handlePrefillInquiry({
                            message:
                              'Hi Jishan, I found you via Upwork and would like to discuss a project.',
                          })
                        }
                        className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        <UpworkIcon className="w-5 h-5" />
                        <span>Upwork</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handlePrefillInquiry({
                            message:
                              'Hi Jishan, I found you via Freelancer.com and would like to discuss a project.',
                          })
                        }
                        className="inline-flex items-center gap-1.5 font-semibold text-slate-200 hover:text-sky-300 transition-colors cursor-pointer"
                      >
                        <FreelancerIcon className="w-5 h-5" />
                        <span>Freelancer</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={scrollToContact}
                      className="sky-cta inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      <span>Request Project Quote</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <a
                      href="#platforms"
                      className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold text-slate-200 hover:text-sky-300 transition-colors duration-150 whitespace-nowrap"
                    >
                      <span>Explore All Website Types</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>

                {/* Right Column: Matching-Height Studio Visual */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-6"
                >
                  <MagicCard
                    variant="dark"
                    accent="sky"
                    className="relative w-full h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-sky-400/25 bg-[#0A1936]/90"
                  >
                    <img
                      src="/src/assets/images/project_ai_workflow_1795813573786.jpg"
                      alt="Freelancer Jishan engineering workstation displaying full-stack code and deployment terminal"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </MagicCard>
                </motion.div>
              </div>

              {/* 4-Column Full-Width KPI Strip Below Hero Split */}
              <div className="mt-10 lg:mt-14 bg-[#0A1936]/85 backdrop-blur-xs border border-sky-400/20 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-sky-400/15">
                {HERO_METRICS.map((metric, idx) => (
                  <div
                    key={metric.label}
                    className="p-6 transition-colors duration-200 hover:bg-[#0D2147]/70"
                  >
                    <div
                      className={`font-display text-3xl font-bold tracking-tight tabular-nums ${
                        HERO_KPI_TONES[idx % HERO_KPI_TONES.length]
                      }`}
                    >
                      {metric.value}
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-white">
                      {metric.label}
                    </div>
                    <div className="mt-1 text-xs text-slate-300">{metric.context}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Unique Multi-Color Stack Marquee Divider on Deep Navy Bar */}
          <div
            aria-label="Core technologies and hosting panels"
            className="border-b border-sky-400/15 bg-[#050D1E] overflow-hidden py-3.5"
          >
            <div className="flex w-max animate-ticker">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center shrink-0">
                  {TICKER_ITEMS.map((item) => (
                    <span
                      key={`${dup}-${item.label}`}
                      className="inline-flex items-center text-xs sm:text-sm font-semibold whitespace-nowrap px-4"
                    >
                      <span className={item.colorClass}>{item.label}</span>
                      <span className="ml-8 text-sky-400/40" aria-hidden="true">
                        ·
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Services & Extra Service Provider Directory */}
          <section
            id="services"
            className="navy-band-deep border-b border-sky-400/15 py-16 lg:py-24"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-sky-300 tracking-wide">
                    Full-Stack & Server Capabilities
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                    Web engineering, AI rapid builds, and{' '}
                    <span className="sky-gradient-text">full-cycle VPS services.</span>
                  </h2>
                  <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
                    From frontend pixels and database queries to firewall rules and control panel
                    tuning, every engagement covers both the application and the server it runs on.
                  </p>
                </div>

                {/* Interactive Animated Multi-Color Segmented Filter Controls */}
                <div
                  role="tablist"
                  aria-label="Filter services by specialty"
                  className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#061024]/95 border border-sky-400/20 rounded-xl self-start"
                >
                  {SERVICE_FILTER_TABS.map((tab) => {
                    const isSelected = serviceFilter === tab.id;
                    const TabIcon = tab.Icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setServiceFilter(tab.id)}
                        className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'text-slate-950'
                            : 'text-slate-200 hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="service-tab-bg"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className={`absolute inset-0 ${tab.activeBg} rounded-lg shadow-sm`}
                          />
                        )}
                        <TabIcon
                          className={`relative z-10 w-3.5 h-3.5 ${
                            isSelected ? 'text-slate-950' : tab.iconColor
                          }`}
                        />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredServices.map((service, idx) => {
                  const tone = SERVICE_ACCENT[service.category];
                  return (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(idx * 0.04, 0.16),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex"
                    >
                      <MagicCard
                        variant="dark"
                        accent={tone.magic}
                        className="w-full bg-[#0A1936]/90 backdrop-blur-xs border border-sky-400/15 rounded-2xl p-6 sm:p-8 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-4 text-xs font-medium text-slate-400">
                            <span>
                              <span
                                className={`font-mono tabular-nums font-semibold ${tone.text}`}
                              >
                                {service.number}.
                              </span>{' '}
                              {service.categoryLabel}
                            </span>
                            <span className="tabular-nums text-slate-300">
                              {service.turnaround} · {service.startingAt}
                            </span>
                          </div>

                          <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                            {service.title}
                          </h3>

                          <p className="mt-2.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                            {service.summary}
                          </p>

                          <ul className="mt-5 space-y-2 border-t border-sky-400/10 pt-5">
                            {service.deliverables.slice(0, 3).map((deliverable) => (
                              <li
                                key={deliverable}
                                className="flex items-start gap-2.5 text-sm text-slate-200"
                              >
                                <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tone.text}`} />
                                <span>{deliverable}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-6 pt-5 border-t border-sky-400/10 flex flex-wrap items-center justify-between gap-4">
                          <span className="text-xs font-mono text-slate-400 truncate max-w-xs">
                            {service.stackFocus}
                          </span>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setActiveServiceModal(service)}
                              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:text-sky-300 py-2 px-3 rounded-lg border border-sky-400/25 hover:border-sky-400/60 bg-[#061024] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5 text-sky-400" />
                              <span>Inspect Scope</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handlePrefillInquiry({
                                  serviceId: service.id,
                                  message: `Hi Jishan, I would like to discuss ${service.title} (${service.stackFocus}).`,
                                })
                              }
                              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold py-2 px-3 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${tone.btnBg}`}
                            >
                              <span>Request</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </MagicCard>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* All Website & Platform Types Showcase (Deep Navy + Multi-Tone Sky) */}
          <PlatformCatalog onSelectPlatform={handleSelectPlatformType} />

          {/* Technical Stack Matrix */}
          <section
            id="stack"
            className="bg-[#061024] border-b border-sky-400/15 py-16 lg:py-24"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-sky-300 tracking-wide">
                    Languages, Frameworks & Panels
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                    Polyglot application stack and{' '}
                    <span className="sky-gradient-text">production control panels.</span>
                  </h2>
                  <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
                    Select any technology below to inspect how it fits into your project or
                    pre-fill a custom build inquiry.
                  </p>
                </div>

                {/* Multi-Color Stack Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter stack categories"
                  className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#0A1936]/95 border border-sky-400/20 rounded-xl self-start"
                >
                  {STACK_FILTER_TABS.map((tab) => {
                    const isSelected = stackFilter === tab.id;
                    const TabIcon = tab.Icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setStackFilter(tab.id)}
                        className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'text-slate-950'
                            : 'text-slate-200 hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="stack-tab-bg"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className={`absolute inset-0 ${tab.activeBg} rounded-lg shadow-sm`}
                          />
                        )}
                        <TabIcon
                          className={`relative z-10 w-3.5 h-3.5 ${
                            isSelected ? 'text-slate-950' : tab.iconColor
                          }`}
                        />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedTech && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 bg-[#0A1936]/95 border border-sky-400/40 rounded-xl px-5 py-3.5 shadow-lg shadow-sky-950/30">
                  <span className="inline-flex items-center gap-2 text-sm text-slate-200">
                    <Sparkles className="w-4 h-4 text-sky-400" />
                    <span>
                      Focused Stack: <strong className="text-white">{selectedTech}</strong>
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handlePrefillInquiry({
                        message: `Hi Jishan, I need help building or deploying a project using ${selectedTech}.`,
                      })
                    }
                    className="sky-cta inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-gradient-to-r from-sky-400 to-cyan-400 hover:brightness-110 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Inquire about {selectedTech}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div
                className={`mt-10 grid grid-cols-1 ${
                  stackFilter === 'all' ? 'md:grid-cols-2' : 'max-w-3xl'
                } gap-6`}
              >
                {STACK_CATEGORIES.filter(
                  (category) => stackFilter === 'all' || category.id === stackFilter
                ).map((category) => {
                  const catKey = category.id as Exclude<StackFilter, 'all'>;
                  const catMeta = STACK_CATEGORY_STYLE[catKey] ?? STACK_CATEGORY_STYLE.frontend;
                  const CatIcon = catMeta.Icon;
                  return (
                    <MagicCard
                      key={category.id}
                      variant="dark"
                      accent={catMeta.magic}
                      className="bg-[#0A1936]/85 backdrop-blur-xs border border-sky-400/15 rounded-2xl p-6 sm:p-7 flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${catMeta.iconBox}`}
                          >
                            <CatIcon className="w-5 h-5" />
                          </span>
                          <div>
                            <div className="flex items-baseline gap-2">
                              <span
                                className={`font-mono text-xs font-semibold tabular-nums ${catMeta.numTone}`}
                              >
                                {category.number}.
                              </span>
                              <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                                {category.title}
                              </h3>
                            </div>
                            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                              {category.description}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 space-y-2 border-t border-sky-400/15 pt-4">
                        {category.items.map((tech) => {
                          const isSelected = selectedTech === tech.name;
                          const itemStyle = TECH_ITEM_STYLE[tech.name] ?? {
                            Icon: Code2,
                            badge: 'bg-sky-500/15 border-sky-400/35 text-sky-300',
                            titleColor: 'text-sky-200',
                            activeRow: 'bg-sky-500/12 border-sky-400/50',
                            pillBtn: 'bg-gradient-to-r from-sky-400 to-cyan-400 text-slate-950',
                          };
                          const TechIcon = itemStyle.Icon;
                          return (
                            <button
                              key={tech.name}
                              type="button"
                              onClick={() =>
                                setSelectedTech((prev) =>
                                  prev === tech.name ? null : tech.name
                                )
                              }
                              className={`group w-full text-left py-2.5 px-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 transition-all duration-150 cursor-pointer ${
                                isSelected
                                  ? `${itemStyle.activeRow} text-white shadow-md`
                                  : 'bg-[#061024]/70 border-sky-400/10 hover:border-sky-400/35 hover:bg-[#0D2147]/70 hover:translate-x-0.5'
                              }`}
                            >
                              <span className="inline-flex items-center gap-2.5 shrink-0">
                                <span
                                  className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${itemStyle.badge}`}
                                >
                                  <TechIcon className="w-4 h-4" />
                                </span>
                                <span
                                  className={`font-semibold text-sm whitespace-nowrap ${
                                    isSelected ? itemStyle.titleColor : 'text-white'
                                  }`}
                                >
                                  {tech.name}
                                </span>
                              </span>

                              <span className="inline-flex items-center justify-between sm:justify-end gap-2.5 min-w-0">
                                <span className="text-xs sm:text-sm text-slate-300 sm:text-right">
                                  {tech.role}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 transition-opacity ${
                                    isSelected
                                      ? `${itemStyle.pillBtn} opacity-100`
                                      : 'bg-white/5 text-slate-300 opacity-70 group-hover:opacity-100'
                                  }`}
                                >
                                  <span>{isSelected ? 'Selected' : 'Select'}</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </MagicCard>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Selected Case Studies / Portfolio Showcase */}
          <section
            id="projects"
            className="navy-band-deep py-16 lg:py-24 border-b border-sky-400/15"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-sm font-medium text-sky-300 tracking-wide">
                    Proven Client Delivery
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                    Selected client builds and{' '}
                    <span className="sky-gradient-text">server deployments.</span>
                  </h2>
                  <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
                    Click any case study to inspect the architecture, VPS configuration, and read
                    or post project comments.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#061024]/95 border border-sky-400/20 rounded-xl self-start"
                >
                  {PROJECT_FILTER_TABS.map((tab) => {
                    const isSelected = projectFilter === tab.id;
                    const TabIcon = tab.Icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setProjectFilter(tab.id)}
                        className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'text-slate-950'
                            : 'text-slate-200 hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="project-tab-bg"
                            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                            className={`absolute inset-0 ${tab.activeBg} rounded-lg shadow-sm`}
                          />
                        )}
                        <TabIcon
                          className={`relative z-10 w-3.5 h-3.5 ${
                            isSelected ? 'text-slate-950' : tab.iconColor
                          }`}
                        />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bento Showcase Grid */}
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
                {filteredProjects.map((project, index) => {
                  const isLead = projectFilter === 'all' && index === 0;
                  const commentCount = reviews.filter((r) => r.projectId === project.id).length;
                  const tone = PROJECT_ACCENT[project.category];
                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min(index * 0.05, 0.2),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className={`flex ${
                        isLead
                          ? 'lg:col-span-7'
                          : index === 1 && projectFilter === 'all'
                            ? 'lg:col-span-5'
                            : 'lg:col-span-4'
                      }`}
                    >
                      <MagicCard
                        variant="dark"
                        accent={tone.magic}
                        className="group w-full bg-[#0A1936]/90 backdrop-blur-xs border border-sky-400/15 rounded-2xl overflow-hidden flex flex-col justify-between"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => setActiveCaseStudy(project)}
                            className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
                          >
                            {project.visualType === 'photo' && project.image ? (
                              <div className="aspect-4/3 w-full overflow-hidden bg-[#061024] border-b border-sky-400/15">
                                <img
                                  src={project.image}
                                  alt={project.imageAlt ?? project.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              </div>
                            ) : project.visualType === 'topology' ? (
                              <div className="aspect-4/3 w-full bg-[#061024] text-slate-100 border-b border-sky-400/15 p-6 flex flex-col justify-between">
                                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                                  <span>Deployment Topology</span>
                                  <span>{project.year}</span>
                                </div>
                                <div className="space-y-3 my-auto py-4">
                                  <div className="flex items-center gap-3 text-xs font-mono">
                                    <Layers className={`w-4 h-4 shrink-0 ${tone.text}`} />
                                    <span className="text-slate-200">
                                      React + Tailwind UI → Express / Python Workers
                                    </span>
                                  </div>
                                  <div className="h-px bg-sky-400/15" />
                                  <div className="flex items-center gap-3 text-xs font-mono">
                                    <Server className="w-4 h-4 text-cyan-300 shrink-0" />
                                    <span className="text-slate-200">
                                      CloudPanel VPS · Systemd · MySQL 8
                                    </span>
                                  </div>
                                </div>
                                <div className={`text-xs font-mono ${tone.text}`}>
                                  {project.impactMetric}
                                </div>
                              </div>
                            ) : (
                              <div className="aspect-4/3 w-full bg-[#061024] text-slate-100 border-b border-sky-400/15 p-6 flex flex-col justify-between">
                                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                                  <span>Dual-Panel Architecture</span>
                                  <span>{project.year}</span>
                                </div>
                                <div className="space-y-3 my-auto py-4 font-mono text-xs">
                                  <div className="flex items-center gap-3">
                                    <Terminal className={`w-4 h-4 shrink-0 ${tone.text}`} />
                                    <span className="text-slate-200">
                                      cPanel / WHM (Mail & Reseller Accounts)
                                    </span>
                                  </div>
                                  <div className="h-px bg-sky-400/15" />
                                  <div className="flex items-center gap-3">
                                    <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                                    <span className="text-slate-200">
                                      aaPanel (PM2 Node.js & Laravel FPM)
                                    </span>
                                  </div>
                                </div>
                                <div className={`text-xs font-mono ${tone.text}`}>
                                  {project.impactMetric}
                                </div>
                              </div>
                            )}
                          </button>

                          <div className="p-6">
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span className={tone.text}>{project.categoryLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{project.client}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{project.year}</span>
                            </div>

                            <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-white">
                              <button
                                type="button"
                                onClick={() => setActiveCaseStudy(project)}
                                className="text-left hover:text-sky-300 transition-colors cursor-pointer"
                              >
                                {project.title}
                              </button>
                            </h3>

                            <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                              {project.summary}
                            </p>
                          </div>
                        </div>

                        <div className="px-6 pb-6 pt-3 border-t border-sky-400/10 flex items-center justify-between gap-4">
                          <span className={`text-xs font-semibold tabular-nums ${tone.text}`}>
                            {project.impactMetric}
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveCaseStudy(project)}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums hover:brightness-125 ${tone.text}`}
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>
                              Case Study{commentCount > 0 ? ` · ${commentCount} reviews` : ''}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </MagicCard>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* VPS Control Panel & Deployment Architecture Explorer */}
          <section
            id="deployment"
            className="bg-[#050E20] text-slate-100 py-16 lg:py-24 border-b border-sky-400/15 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-3xl animate-sky-ambient"
            />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-cyan-300 tracking-wide">
                  Infrastructure & Control Panel Mastery
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                  Expert VPS setup across{' '}
                  <span className="sky-gradient-text">
                    cPanel, aaPanel, CyberPanel, and CloudPanel.
                  </span>
                </h2>
                <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
                  Compare hosting panels and inspect the exact hardening, web engine, and runtime
                  configuration delivered on every server setup.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Panel Selector List with Unique Colors & Icons */}
                <div className="lg:col-span-4 flex flex-col gap-2.5">
                  {PANEL_SPECS.map((panel) => {
                    const isActive = panel.id === activePanel.id;
                    const panelTone = PANEL_STYLE_MAP[panel.id];
                    const PanelIcon = panelTone.Icon;
                    return (
                      <button
                        key={panel.id}
                        type="button"
                        onClick={() => setActivePanelId(panel.id)}
                        className={`w-full text-left px-5 py-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                          isActive
                            ? `${panelTone.activeBorder} text-white`
                            : 'bg-[#0A1936]/80 border-sky-400/15 text-slate-300 hover:border-sky-400/45'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="inline-flex items-center gap-2 font-display text-lg font-semibold">
                            <PanelIcon className={`w-4 h-4 ${panelTone.iconColor}`} />
                            <span>{panel.name}</span>
                          </span>
                          <span className={`text-xs font-mono tabular-nums whitespace-nowrap ${panelTone.iconColor}`}>
                            {panel.turnaround}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                          {panel.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Active Panel Architecture Blueprint */}
                <div className="lg:col-span-8">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePanel.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <MagicCard
                        variant="dark"
                        accent={PANEL_STYLE_MAP[activePanel.id].magic}
                        className="bg-[#0A1936]/90 backdrop-blur-xs border border-sky-400/20 rounded-2xl p-6 sm:p-8 space-y-6"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-400/15 pb-6">
                          <div>
                            <h3 className="font-display text-2xl font-bold text-white">
                              {activePanel.name} Production Blueprint
                            </h3>
                            <p className={`mt-1 text-sm font-mono ${PANEL_STYLE_MAP[activePanel.id].iconColor}`}>
                              {activePanel.engine}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handlePrefillInquiry({
                                serviceId: 'panel-vps-setup',
                                panelPreference: activePanel.name,
                                message: `Hi Jishan, I need a ${activePanel.name} VPS setup and web app deployment.`,
                              })
                            }
                            className={`sky-cta inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg cursor-pointer whitespace-nowrap shrink-0 transition-all ${PANEL_STYLE_MAP[activePanel.id].ctaBg}`}
                          >
                            <Rocket className="w-4 h-4" />
                            <span>Deploy with {activePanel.name}</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div>
                          <div className="text-xs font-medium text-slate-400">
                            Recommended Workload
                          </div>
                          <p className="mt-1.5 text-sm sm:text-base text-slate-200 leading-relaxed">
                            {activePanel.bestFor}
                          </p>
                        </div>

                        <div>
                          <div className="text-xs font-medium text-slate-400">
                            Included Security & Performance Hardening
                          </div>
                          <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {activePanel.includedHardening.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed bg-[#061024]/95 border border-sky-400/15 rounded-xl p-3.5"
                              >
                                <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-2 border-t border-sky-400/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                          <span>
                            Supported Runtimes: {activePanel.supportedApps.join(' · ')}
                          </span>
                          <span className="font-mono tabular-nums text-sky-300">
                            Turnaround: {activePanel.turnaround}
                          </span>
                        </div>
                      </MagicCard>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </section>

          {/* Engagement Models / Extra Service Packages */}
          <section className="navy-band-elevated py-16 lg:py-24 border-b border-sky-400/15">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-sky-300 tracking-wide">
                  Transparent Service Packages
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                  Flexible engagement models for{' '}
                  <span className="sky-gradient-text">launches, rescues, and retainers.</span>
                </h2>
                <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
                  Choose the engagement structure that fits your timeline — from a 24-hour VPS setup
                  to a multi-week full-stack build.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {ENGAGEMENT_PLANS.map((plan, idx) => {
                  const tone = PLAN_ACCENTS[idx % PLAN_ACCENTS.length];
                  return (
                    <motion.div
                      key={plan.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(idx * 0.05, 0.2),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex"
                    >
                      <MagicCard
                        variant="dark"
                        accent={tone.magic}
                        className="w-full bg-[#0A1936]/90 backdrop-blur-xs border border-sky-400/15 rounded-2xl p-6 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span
                              className={`font-mono font-semibold tabular-nums ${tone.text}`}
                            >
                              {plan.number}.
                            </span>
                            <span>{plan.cadence}</span>
                          </div>

                          <h3 className="mt-3 font-display text-xl font-bold text-white">
                            {plan.title}
                          </h3>
                          <div className={`mt-1 text-sm font-semibold ${tone.text}`}>
                            {plan.priceLabel}
                          </div>
                          <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                            {plan.idealFor}
                          </p>

                          <ul className="mt-5 space-y-2.5 border-t border-sky-400/10 pt-5">
                            {plan.highlights.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 text-xs sm:text-sm text-slate-200 leading-relaxed"
                              >
                                <Check className={`w-4 h-4 shrink-0 mt-0.5 ${tone.text}`} />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handlePrefillInquiry({
                              serviceId: plan.defaultServiceId,
                              message: `Hi Jishan, I am interested in the "${plan.title}" package.`,
                            })
                          }
                          className={`sky-cta mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg cursor-pointer whitespace-nowrap transition-all ${tone.ctaBg}`}
                        >
                          <tone.Icon className="w-4 h-4" />
                          <span>Choose {plan.title.split(' ')[0]} Plan</span>
                        </button>
                      </MagicCard>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Team Developer Portal, Welcome Dashboard & Admin Task/Project Manager */}
          <TeamDevPortal
            teamMembers={teamMembers}
            teamProjects={teamProjects}
            workTasks={workTasks}
            adminConfigured={adminConfigured}
            currentUser={currentUser}
            authToken={authToken}
            onAuthSuccess={handleTeamAuthSuccess}
            onLogout={handleTeamLogout}
            onProfileUpdated={handleProfileUpdated}
            onProjectCreated={handleProjectCreated}
            onTaskCreated={handleTaskCreated}
            onTaskUpdated={handleTaskUpdated}
            onTaskDeleted={handleTaskDeleted}
          />

          {/* Real-Time Client Reviews, Collaboration Meet, Team Dev Chat & Community Hub */}
          <CollaborationHub
            reviews={reviews}
            meetings={meetings}
            chatMessages={chatMessages}
            communityPosts={communityPosts}
            wsConnected={wsConnected}
            onlineCount={onlineCount}
            onCreateReview={handleCreateReview}
            onCreateMeeting={handleCreateMeeting}
            onSendChat={handleSendChat}
            onCreatePost={handleCreatePost}
            onCreateReply={handleCreateReply}
            onUpvotePost={handleUpvotePost}
          />

          {/* Client Proof + Marketplaces + Direct Contact Section */}
          <section
            id="contact"
            ref={contactSectionRef}
            className="navy-band-deep border-t border-sky-400/15 py-16 lg:py-24"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              {/* Attributable Testimonials */}
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Verified outcomes across{' '}
                  <span className="sky-gradient-text">web builds and server migrations.</span>
                </h2>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {TESTIMONIALS.map((item, idx) => {
                    const accentList: MagicAccent[] = ['sky', 'cyan', 'indigo'];
                    const accent = accentList[idx % accentList.length];
                    return (
                      <MagicCard
                        key={item.id}
                        variant="dark"
                        accent={accent}
                        className="bg-[#0A1936]/90 border border-sky-400/15 rounded-2xl p-6 flex flex-col justify-between"
                      >
                        <p className="text-sm text-slate-200 leading-relaxed">
                          “{item.quote}”
                        </p>
                        <footer className="mt-6 pt-4 border-t border-sky-400/10">
                          <div className="text-sm font-semibold text-white">
                            {item.author}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5">
                            {item.role} · {item.company}
                          </div>
                          <div className="text-xs font-mono text-sky-300 mt-2">
                            {item.outcomeNote}
                          </div>
                        </footer>
                      </MagicCard>
                    );
                  })}
                </div>
              </div>

              {/* Global Freelance Marketplaces Strip */}
              <div className="pt-8 border-t border-sky-400/15 space-y-4">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                    Hire via trusted freelance marketplaces or contact directly.
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">
                    Available for milestone contracts on Fiverr, Upwork, and Freelancer.com — or
                    direct project collaboration.
                  </p>
                </div>
                <MarketplaceStrip
                  onSelectMarketplace={(platformName) =>
                    handlePrefillInquiry({
                      message: `Hi Jishan, I would like to hire you via ${platformName} for a web development or VPS deployment project.`,
                    })
                  }
                />
              </div>

              {/* Project Inquiry Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start pt-8 border-t border-sky-400/15">
                {/* Left Info Column */}
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                      Ready to build or deploy your{' '}
                      <span className="sky-gradient-text">next web application?</span>
                    </h2>
                    <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
                      Share your website category, stack, hosting panel, or project goals — or
                      reach out directly by phone, WhatsApp, or email.
                    </p>
                  </div>

                  <div className="bg-[#0A1936]/90 text-slate-100 border border-sky-400/20 rounded-2xl p-6 space-y-5">
                    {/* Direct Phone */}
                    <div>
                      <div className="text-xs font-medium text-slate-400">
                        Phone & WhatsApp
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                        <a
                          href="tel:01789020082"
                          className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-white hover:text-sky-300 transition-colors"
                        >
                          <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                          <span>01789020082</span>
                        </a>
                        <div className="flex items-center gap-2">
                          <a
                            href="https://wa.me/8801789020082"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 text-xs font-semibold text-emerald-300 bg-[#061024] border border-sky-400/20 rounded-lg hover:border-emerald-400 transition-colors"
                          >
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyPhone}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 bg-[#061024] border border-sky-400/20 rounded-lg hover:border-sky-400 transition-colors cursor-pointer"
                          >
                            {copiedPhone ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-sky-400" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Direct Email */}
                    <div className="pt-4 border-t border-sky-400/15">
                      <div className="text-xs font-medium text-slate-400">Direct Email</div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                        <a
                          href="mailto:frelancerjishan@gmail.com"
                          className="inline-flex items-center gap-2 font-mono text-sm font-medium text-white hover:text-sky-300 transition-colors"
                        >
                          <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                          <span>frelancerjishan@gmail.com</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 bg-[#061024] border border-sky-400/20 rounded-lg hover:border-sky-400 transition-colors cursor-pointer"
                        >
                          {copiedEmail ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-sky-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-sky-400/15 space-y-2 text-xs text-slate-300">
                      <div>Typical response window: Within 4 hours</div>
                      <div>
                        Supported VPS hosts: DigitalOcean · Vultr · Hetzner · AWS · Contabo ·
                        Linode
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Form Column */}
                <div className="lg:col-span-7 bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 sm:p-8">
                  {submittedBrief ? (
                    <div className="space-y-5">
                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-sky-300">
                        <Check className="w-5 h-5" />
                        <span>Inquiry prepared for Freelancer Jishan</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        Thank you, {submittedBrief.name}. Your brief is ready to send.
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Platform:{' '}
                        <strong className="text-white">{submittedBrief.platformType}</strong> ·
                        Service:{' '}
                        <strong className="text-white">
                          {selectedServiceObject?.title ?? submittedBrief.serviceId}
                        </strong>{' '}
                        · Panel:{' '}
                        <strong className="text-white">{submittedBrief.panelPreference}</strong>{' '}
                        · Budget:{' '}
                        <strong className="text-white">{submittedBrief.budget}</strong>
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <a
                          href={buildMailtoHref(submittedBrief)}
                          className="sky-cta inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg whitespace-nowrap"
                        >
                          <Mail className="w-4 h-4" />
                          <span>Open in Email Client</span>
                        </a>
                        <a
                          href={`https://wa.me/8801789020082?text=${encodeURIComponent(
                            `Hi Jishan, I'm ${submittedBrief.name}. Platform: ${submittedBrief.platformType}. Service: ${selectedServiceObject?.title ?? submittedBrief.serviceId}. Panel: ${submittedBrief.panelPreference}. ${submittedBrief.message}`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#061024] border border-sky-400/20 hover:border-sky-400 rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Phone className="w-4 h-4 text-emerald-400" />
                          <span>Send via WhatsApp (01789020082)</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setSubmittedBrief(null)}
                          className="px-4 py-3 text-sm font-semibold text-slate-300 hover:text-white cursor-pointer"
                        >
                          Edit Details
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitForm} noValidate className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="inquiry-name"
                            className="block text-sm font-semibold text-slate-200"
                          >
                            Your Name
                          </label>
                          <input
                            id="inquiry-name"
                            type="text"
                            value={formState.name}
                            onChange={(e) =>
                              setFormState((prev) => ({ ...prev, name: e.target.value }))
                            }
                            placeholder="e.g. Tariq Mahmud"
                            className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                          />
                          {formErrors.name && (
                            <p className="mt-1 text-xs text-rose-400">{formErrors.name}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="inquiry-email"
                            className="block text-sm font-semibold text-slate-200"
                          >
                            Email Address
                          </label>
                          <input
                            id="inquiry-email"
                            type="email"
                            value={formState.email}
                            onChange={(e) =>
                              setFormState((prev) => ({ ...prev, email: e.target.value }))
                            }
                            placeholder="you@company.com"
                            className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                          />
                          {formErrors.email && (
                            <p className="mt-1 text-xs text-rose-400">{formErrors.email}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="inquiry-platform"
                            className="block text-sm font-semibold text-slate-200"
                          >
                            Website / App Type
                          </label>
                          <select
                            id="inquiry-platform"
                            value={formState.platformType}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                platformType: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                          >
                            {PLATFORM_TYPES.map((pt) => (
                              <option key={pt.id} value={pt.title}>
                                {pt.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="inquiry-service"
                            className="block text-sm font-semibold text-slate-200"
                          >
                            Primary Service
                          </label>
                          <select
                            id="inquiry-service"
                            value={formState.serviceId}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                serviceId: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                          >
                            {SERVICES.map((svc) => (
                              <option key={svc.id} value={svc.id}>
                                {svc.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="inquiry-panel"
                            className="block text-sm font-semibold text-slate-200"
                          >
                            Server / Control Panel
                          </label>
                          <select
                            id="inquiry-panel"
                            value={formState.panelPreference}
                            onChange={(e) =>
                              setFormState((prev) => ({
                                ...prev,
                                panelPreference: e.target.value,
                              }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                          >
                            <option value="CloudPanel">CloudPanel</option>
                            <option value="CyberPanel">CyberPanel</option>
                            <option value="aaPanel">aaPanel</option>
                            <option value="cPanel & WHM">cPanel & WHM</option>
                            <option value="Custom Linux VPS (No Panel)">
                              Custom Linux VPS (No Panel)
                            </option>
                            <option value="Need Recommendation">Need Recommendation</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="inquiry-budget"
                            className="block text-sm font-semibold text-slate-200"
                          >
                            Estimated Budget
                          </label>
                          <select
                            id="inquiry-budget"
                            value={formState.budget}
                            onChange={(e) =>
                              setFormState((prev) => ({ ...prev, budget: e.target.value }))
                            }
                            className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                          >
                            <option value="Under $300 (Quick Setup / Fix)">
                              Under $300 (Setup / Fix)
                            </option>
                            <option value="$300 – $800">$300 – $800</option>
                            <option value="$500 – $1,500">$500 – $1,500</option>
                            <option value="$1,500 – $4,000+">$1,500 – $4,000+</option>
                            <option value="Monthly Retainer">Monthly Retainer</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="inquiry-message"
                          className="block text-sm font-semibold text-slate-200"
                        >
                          Project Scope & Stack Details
                        </label>
                        <textarea
                          id="inquiry-message"
                          rows={4}
                          value={formState.message}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, message: e.target.value }))
                          }
                          placeholder="Describe your web app (e-commerce, POS, crypto, streaming, social chat, movie/blog, or custom), preferred stack, or VPS requirements..."
                          className="mt-1.5 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                        />
                        {formErrors.message && (
                          <p className="mt-1 text-xs text-rose-400">{formErrors.message}</p>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                        <button
                          type="submit"
                          className="sky-cta inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          <span>Prepare Project Inquiry</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <span className="text-xs text-slate-300">
                          Direct response via 01789020082 or frelancerjishan@gmail.com.
                        </span>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Deep Navy Footer */}
        <footer className="bg-[#050D1E] text-slate-300 border-t border-sky-400/15 py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="font-display text-base font-bold text-white">
                Freelancer Jishan
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Full-Stack Web Development · AI Vibe Coding · cPanel, aaPanel, CyberPanel &
                CloudPanel VPS Architecture
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-300">
              <a href="#services" className="hover:text-sky-300 transition-colors">
                Services
              </a>
              <a href="#platforms" className="hover:text-sky-300 transition-colors">
                Platforms
              </a>
              <a href="#projects" className="hover:text-sky-300 transition-colors">
                Projects
              </a>
              <a href="#community" className="hover:text-sky-300 transition-colors">
                Community
              </a>
              <a
                href="tel:01789020082"
                className="hover:text-sky-300 transition-colors font-mono"
              >
                01789020082
              </a>
              <a
                href="mailto:frelancerjishan@gmail.com"
                className="hover:text-sky-300 transition-colors font-mono"
              >
                frelancerjishan@gmail.com
              </a>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                <FiverrIcon className="w-5 h-5" />
                <UpworkIcon className="w-5 h-5" />
                <FreelancerIcon className="w-5 h-5" />
              </span>
              <span className="text-xs text-slate-400 tabular-nums">
                © 2026 Freelancer Jishan
              </span>
            </div>
          </div>
        </footer>

        {/* Modals */}
        <CaseStudyModal
          project={activeCaseStudy}
          reviews={reviews}
          onClose={() => setActiveCaseStudy(null)}
          onAddProjectReview={handleCreateReview}
          onRequestSimilar={(project) => {
            setActiveCaseStudy(null);
            handlePrefillInquiry({
              serviceId:
                project.category === 'vps-panels'
                  ? 'panel-vps-setup'
                  : project.category === 'ai-vibe'
                    ? 'ai-vibe-coding'
                    : 'fullstack-webapps',
              message: `Hi Jishan, I saw "${project.title}" and want to build or deploy something similar (${project.stack.join(', ')}).`,
            });
          }}
        />

        <ServiceDetailModal
          service={activeServiceModal}
          onClose={() => setActiveServiceModal(null)}
          onSelectService={(service) => {
            setActiveServiceModal(null);
            handlePrefillInquiry({
              serviceId: service.id,
              message: `Hi Jishan, I would like to book "${service.title}" (${service.stackFocus}).`,
            });
          }}
        />
      </div>
    </MotionConfig>
  );
}
