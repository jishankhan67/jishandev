export type ChatRoomId = 'client-desk' | 'dev-team-collab' | 'vps-panel-ops';

export type ParticipantRole = 'Client' | 'Developer' | 'Team Partner';

export type TeamAccountRole = 'admin' | 'developer';

export type DeveloperAvailability = 'Available' | 'On Sprint' | 'Busy';

export type TaskCategory =
  | 'Web Development'
  | 'E-Commerce & POS'
  | 'VPS & Panels'
  | 'AI Vibe Coding'
  | 'Security & Fixes'
  | 'UI / UX Polish';

export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Done';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface TeamMemberPublic {
  id: string;
  name: string;
  role: TeamAccountRole;
  specialty: string;
  skills: string[];
  bio: string;
  availability: DeveloperAvailability;
  portfolioUrl: string;
  accentColor: 'sky' | 'cyan' | 'indigo' | 'emerald' | 'amber';
  createdAt: string;
  updatedAt: string;
}

export interface TeamMemberProfile extends TeamMemberPublic {
  email: string;
}

export interface TeamProject {
  id: string;
  title: string;
  category: TaskCategory;
  clientName: string;
  stack: string;
  deadline: string;
  status: 'Active' | 'Planning' | 'Completed';
  createdBy: string;
  createdAt: string;
}

export interface TaskNote {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: TeamAccountRole;
  body: string;
  createdAt: string;
}

export interface WorkTask {
  id: string;
  projectId: string;
  projectTitle: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  assignedToId: string;
  assignedToName: string;
  adminNote: string;
  dueDate: string;
  notes: TaskNote[];
  createdAt: string;
  updatedAt: string;
}

export interface ProjectReview {
  id: string;
  projectId: string;
  projectTitle: string;
  authorName: string;
  authorRole: string;
  company: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PublicMeeting {
  id: string;
  title: string;
  meetType: 'Discovery Call' | 'VPS Emergency Rescue' | 'Code & Architecture Sync' | 'Team Collaboration';
  requesterName: string;
  date: string;
  timeSlot: string;
  timezone: string;
  platform: 'Google Meet' | 'Zoom' | 'Phone (01789020082)' | 'WhatsApp Call';
  status: 'Confirmed' | 'Pending Review';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: ChatRoomId;
  senderName: string;
  senderRole: ParticipantRole;
  body: string;
  createdAt: string;
}

export interface CommunityReply {
  id: string;
  authorName: string;
  authorRole: ParticipantRole;
  body: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  topicTag: 'Web Development' | 'VPS & Panels' | 'AI Vibe Coding' | 'Client Feedback';
  title: string;
  authorName: string;
  authorRole: ParticipantRole;
  body: string;
  upvotes: number;
  replies: CommunityReply[];
  createdAt: string;
}

export interface CollaborationBootstrap {
  reviews: ProjectReview[];
  meetings: PublicMeeting[];
  chatMessages: ChatMessage[];
  communityPosts: CommunityPost[];
  teamMembers: TeamMemberPublic[];
  teamProjects: TeamProject[];
  workTasks: WorkTask[];
  adminConfigured: boolean;
  onlineCount: number;
}

export type WsServerEvent =
  | { type: 'presence:update'; payload: { onlineCount: number } }
  | { type: 'review:created'; payload: ProjectReview }
  | { type: 'meeting:created'; payload: PublicMeeting }
  | { type: 'chat:message'; payload: ChatMessage }
  | { type: 'community:post_created'; payload: CommunityPost }
  | { type: 'community:reply_created'; payload: { postId: string; reply: CommunityReply } }
  | { type: 'community:post_upvoted'; payload: { postId: string; upvotes: number } }
  | { type: 'team:member_updated'; payload: TeamMemberPublic }
  | { type: 'team:project_created'; payload: TeamProject }
  | { type: 'team:task_created'; payload: WorkTask }
  | { type: 'team:task_updated'; payload: WorkTask }
  | { type: 'team:task_deleted'; payload: { taskId: string } }
  | { type: 'team:admin_configured'; payload: { adminConfigured: boolean } };
