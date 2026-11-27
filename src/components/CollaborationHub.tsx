import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  Code2,
  LayoutGrid,
  MessageCircleHeart,
  MessageSquare,
  Send,
  Server,
  Sparkles,
  Star,
  ThumbsUp,
  Users,
  Video,
} from 'lucide-react';
import { MagicCard } from './MagicCard';
import { CASE_STUDIES } from '../data/portfolioData';
import type {
  ChatMessage,
  ChatRoomId,
  CommunityPost,
  ParticipantRole,
  ProjectReview,
  PublicMeeting,
} from '../types/collaboration';

type HubTab = 'reviews' | 'meet' | 'chat' | 'community';

interface CollaborationHubProps {
  reviews: ProjectReview[];
  meetings: PublicMeeting[];
  chatMessages: ChatMessage[];
  communityPosts: CommunityPost[];
  wsConnected: boolean;
  onlineCount: number;
  onCreateReview: (payload: {
    projectId: string;
    projectTitle: string;
    authorName: string;
    authorRole: string;
    company: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
  onCreateMeeting: (payload: {
    title: string;
    meetType: PublicMeeting['meetType'];
    requesterName: string;
    contactInfo: string;
    date: string;
    timeSlot: string;
    timezone: string;
    platform: PublicMeeting['platform'];
  }) => Promise<void>;
  onSendChat: (payload: {
    roomId: ChatRoomId;
    senderName: string;
    senderRole: ParticipantRole;
    body: string;
  }) => Promise<void>;
  onCreatePost: (payload: {
    topicTag: CommunityPost['topicTag'];
    title: string;
    authorName: string;
    authorRole: ParticipantRole;
    body: string;
  }) => Promise<void>;
  onCreateReply: (
    postId: string,
    payload: {
      authorName: string;
      authorRole: ParticipantRole;
      body: string;
    }
  ) => Promise<void>;
  onUpvotePost: (postId: string) => Promise<void>;
}

const CHAT_ROOMS: { id: ChatRoomId; label: string; description: string }[] = [
  {
    id: 'client-desk',
    label: 'Client Desk',
    description: 'Direct client Q&A, project scope questions, and marketplace order sync',
  },
  {
    id: 'dev-team-collab',
    label: 'Team Dev Chat',
    description: 'Developer collaboration for React, Vue, Laravel, Node.js, Python & Ruby builds',
  },
  {
    id: 'vps-panel-ops',
    label: 'VPS & Panel Ops',
    description: 'cPanel, aaPanel, CyberPanel, CloudPanel, SSL & server migration support',
  },
];

export function CollaborationHub({
  reviews,
  meetings,
  chatMessages,
  communityPosts,
  wsConnected,
  onlineCount,
  onCreateReview,
  onCreateMeeting,
  onSendChat,
  onCreatePost,
  onCreateReply,
  onUpvotePost,
}: CollaborationHubProps) {
  const [activeTab, setActiveTab] = useState<HubTab>('reviews');

  // Reviews State
  const [reviewProjectFilter, setReviewProjectFilter] = useState<string>('all');
  const [revProjectId, setRevProjectId] = useState<string>(CASE_STUDIES[0].id);
  const [revName, setRevName] = useState('');
  const [revRole, setRevRole] = useState('');
  const [revCompany, setRevCompany] = useState('');
  const [revRating, setRevRating] = useState<number>(5);
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState<string | null>(null);
  const [revSaving, setRevSaving] = useState(false);
  const [revSuccess, setRevSuccess] = useState(false);

  // Meeting Scheduler State
  const [meetTitle, setMeetTitle] = useState('');
  const [meetType, setMeetType] = useState<PublicMeeting['meetType']>('Discovery Call');
  const [meetName, setMeetName] = useState('');
  const [meetContact, setMeetContact] = useState('');
  const [meetDate, setMeetDate] = useState('2026-12-02');
  const [meetSlot, setMeetSlot] = useState('16:00 – 16:45');
  const [meetTimezone, setMeetTimezone] = useState('UTC+6 (Dhaka)');
  const [meetPlatform, setMeetPlatform] = useState<PublicMeeting['platform']>('Google Meet');
  const [meetError, setMeetError] = useState<string | null>(null);
  const [meetSaving, setMeetSaving] = useState(false);
  const [meetSuccess, setMeetSuccess] = useState(false);

  // Live Chat State
  const [activeRoom, setActiveRoom] = useState<ChatRoomId>('client-desk');
  const [chatName, setChatName] = useState('');
  const [chatRole, setChatRole] = useState<ParticipantRole>('Client');
  const [chatBody, setChatBody] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatSending, setChatSending] = useState(false);

  // Community State
  const [topicFilter, setTopicFilter] = useState<'all' | CommunityPost['topicTag']>('all');
  const [postTopic, setPostTopic] = useState<CommunityPost['topicTag']>('Web Development');
  const [postTitle, setPostTitle] = useState('');
  const [postAuthor, setPostAuthor] = useState('');
  const [postRole, setPostRole] = useState<ParticipantRole>('Client');
  const [postBody, setPostBody] = useState('');
  const [postError, setPostError] = useState<string | null>(null);
  const [postSaving, setPostSaving] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);

  const visibleReviews = useMemo(() => {
    if (reviewProjectFilter === 'all') return reviews;
    return reviews.filter((r) => r.projectId === reviewProjectFilter);
  }, [reviews, reviewProjectFilter]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '5.0';
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const roomMessages = useMemo(
    () => chatMessages.filter((m) => m.roomId === activeRoom),
    [chatMessages, activeRoom]
  );

  const visiblePosts = useMemo(() => {
    if (topicFilter === 'all') return communityPosts;
    return communityPosts.filter((p) => p.topicTag === topicFilter);
  }, [communityPosts, topicFilter]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError(null);
    setRevSuccess(false);
    const projectObj = CASE_STUDIES.find((c) => c.id === revProjectId);
    const projectTitle =
      projectObj?.title ?? 'General Web Development & VPS Engagement';

    setRevSaving(true);
    try {
      await onCreateReview({
        projectId: revProjectId,
        projectTitle,
        authorName: revName,
        authorRole: revRole || 'Verified Client',
        company: revCompany || 'Client Partner',
        rating: revRating,
        comment: revComment,
      });
      setRevName('');
      setRevRole('');
      setRevCompany('');
      setRevComment('');
      setRevRating(5);
      setRevSuccess(true);
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Unable to post review.');
    } finally {
      setRevSaving(false);
    }
  };

  const handleMeetingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMeetError(null);
    setMeetSuccess(false);
    setMeetSaving(true);
    try {
      await onCreateMeeting({
        title: meetTitle,
        meetType,
        requesterName: meetName,
        contactInfo: meetContact,
        date: meetDate,
        timeSlot: meetSlot,
        timezone: meetTimezone,
        platform: meetPlatform,
      });
      setMeetTitle('');
      setMeetName('');
      setMeetContact('');
      setMeetSuccess(true);
    } catch (err) {
      setMeetError(err instanceof Error ? err.message : 'Unable to book meeting.');
    } finally {
      setMeetSaving(false);
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChatError(null);
    setChatSending(true);
    try {
      await onSendChat({
        roomId: activeRoom,
        senderName: chatName,
        senderRole: chatRole,
        body: chatBody,
      });
      setChatBody('');
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setChatSending(false);
    }
  };

  const handleCommunitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError(null);
    setPostSaving(true);
    try {
      await onCreatePost({
        topicTag: postTopic,
        title: postTitle,
        authorName: postAuthor,
        authorRole: postRole,
        body: postBody,
      });
      setPostTitle('');
      setPostBody('');
    } catch (err) {
      setPostError(err instanceof Error ? err.message : 'Unable to publish thread.');
    } finally {
      setPostSaving(false);
    }
  };

  const handleReplySubmit = async (postId: string) => {
    setReplyError(null);
    const body = (replyDrafts[postId] ?? '').trim();
    const author = replyAuthor.trim() || chatName.trim() || 'Community Member';
    if (!body) {
      setReplyError('Please write a reply before posting.');
      return;
    }
    try {
      await onCreateReply(postId, {
        authorName: author,
        authorRole: postRole,
        body,
      });
      setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Unable to post reply.');
    }
  };

  return (
    <section
      id="community"
      className="navy-band-deep border-t border-sky-400/15 py-16 lg:py-24 relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-1/4 w-[420px] h-[420px] rounded-full bg-sky-500/10 blur-3xl animate-sky-ambient"
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-sky-300 tracking-wide">
              Live Client & Team Collaboration
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Client reviews, collaboration meets,{' '}
              <span className="sky-gradient-text">live dev chat, and community.</span>
            </h2>
            <p className="mt-3 text-base text-slate-300 leading-relaxed tracking-wide">
              Leave project feedback, schedule a collaboration meeting, message the client and team
              dev desk in real time, or join community discussions.
            </p>
          </div>

          {/* Real WebSocket connection & active participants readout */}
          <div className="flex items-center gap-4 text-xs text-slate-300 bg-[#0A1936]/90 border border-sky-400/20 rounded-xl px-4 py-2.5 self-start lg:self-auto shrink-0">
            <span className="inline-flex items-center gap-2 font-medium text-white">
              <span
                className={`w-2 h-2 rounded-full ${
                  wsConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
                aria-hidden="true"
              />
              <span>{wsConnected ? 'Live Sync Connected' : 'Reconnecting'}</span>
            </span>
            <span aria-hidden="true" className="text-sky-400/40">
              ·
            </span>
            <span className="font-mono tabular-nums text-sky-300">
              {onlineCount} active
            </span>
          </div>
        </div>

        {/* Primary Workspace Switcher with Unique Colors & Icons */}
        <div
          role="tablist"
          aria-label="Collaboration and community workspace tabs"
          className="mt-8 flex flex-wrap items-center gap-1.5 p-1.5 bg-[#061024]/95 border border-sky-400/20 rounded-xl w-fit"
        >
          {(
            [
              {
                id: 'reviews',
                label: `Client Reviews (${reviews.length})`,
                Icon: Star,
                activeBg: 'bg-gradient-to-r from-amber-400 to-orange-400',
                iconTone: 'text-amber-400',
              },
              {
                id: 'meet',
                label: `Collaboration Meet (${meetings.length})`,
                Icon: Video,
                activeBg: 'bg-gradient-to-r from-cyan-400 to-sky-500',
                iconTone: 'text-cyan-400',
              },
              {
                id: 'chat',
                label: 'Client & Dev Chat',
                Icon: MessageSquare,
                activeBg: 'bg-gradient-to-r from-emerald-400 to-teal-500',
                iconTone: 'text-emerald-400',
              },
              {
                id: 'community',
                label: `Community (${communityPosts.length})`,
                Icon: Users,
                activeBg: 'bg-gradient-to-r from-indigo-400 to-violet-500',
                iconTone: 'text-indigo-400',
              },
            ] as const
          ).map(({ id, label, Icon, activeBg, iconTone }) => {
            const isSelected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(id)}
                className={`relative inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'text-slate-950'
                    : 'text-slate-300 hover:text-white hover:bg-[#0B1D3D]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="collab-tab-bg"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className={`absolute inset-0 ${activeBg} rounded-lg`}
                  />
                )}
                <Icon
                  className={`relative z-10 w-4 h-4 shrink-0 ${
                    isSelected ? 'text-slate-950' : iconTone
                  }`}
                />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {/* TAB 1: Project Client Comment & Review System */}
          {activeTab === 'reviews' && (
            <motion.div
              key="tab-reviews"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left: Review Feed */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0A1936]/90 border border-sky-400/15 rounded-xl px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="font-display text-2xl font-bold text-sky-300 tabular-nums">
                      {averageRating} / 5.0
                    </span>
                    <span className="text-xs text-slate-300 tabular-nums">
                      Across {reviews.length} client project reviews
                    </span>
                  </div>

                  <select
                    aria-label="Filter reviews by project"
                    value={reviewProjectFilter}
                    onChange={(e) => setReviewProjectFilter(e.target.value)}
                    className="rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-xs font-medium text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="all">All Projects</option>
                    {CASE_STUDIES.map((cs) => (
                      <option key={cs.id} value={cs.id}>
                        {cs.title}
                      </option>
                    ))}
                    <option value="general-engagement">General Engagement</option>
                  </select>
                </div>

                {visibleReviews.length === 0 ? (
                  <div className="bg-[#0A1936]/90 border border-sky-400/15 rounded-2xl p-8 text-center text-sm text-slate-300">
                    No comments yet for this project. Be the first client to share feedback.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visibleReviews.map((review) => (
                      <MagicCard
                        key={review.id}
                        variant="dark"
                        accent="sky"
                        className="bg-[#0A1936]/90 border border-sky-400/15 rounded-2xl p-6 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                          <span className="font-medium text-sky-300">
                            {review.projectTitle}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-white font-semibold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{review.rating}.0</span>
                          </span>
                        </div>

                        <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                          “{review.comment}”
                        </p>

                        <div className="pt-3 border-t border-sky-400/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                          <div>
                            <strong className="text-white font-semibold">
                              {review.authorName}
                            </strong>{' '}
                            · {review.authorRole} · {review.company}
                          </div>
                          <span className="font-mono tabular-nums">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </MagicCard>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Post a Review / Comment Form */}
              <div className="lg:col-span-5 bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 sm:p-8">
                <h3 className="font-display text-xl font-bold text-white">
                  Leave a Project Comment or Review
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  Worked with Freelancer Jishan on a web app, AI MVP, or VPS deployment? Post your
                  verified comment below.
                </p>

              <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="rev-project"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Project / Service
                  </label>
                  <select
                    id="rev-project"
                    value={revProjectId}
                    onChange={(e) => setRevProjectId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                  >
                    {CASE_STUDIES.map((cs) => (
                      <option key={cs.id} value={cs.id}>
                        {cs.title}
                      </option>
                    ))}
                    <option value="general-engagement">
                      General Web Development & VPS Engagement
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="rev-name"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Your Name
                    </label>
                    <input
                      id="rev-name"
                      type="text"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="e.g. Arif Rahman"
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rev-company"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Company / Role
                    </label>
                    <input
                      id="rev-company"
                      type="text"
                      value={revCompany}
                      onChange={(e) => setRevCompany(e.target.value)}
                      placeholder="e.g. TechNova Studio"
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-200">
                    Rating
                  </span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="p-1.5 rounded-md hover:bg-sky-950/70 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= revRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-mono text-slate-300 tabular-nums">
                      {revRating}.0 / 5.0
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="rev-comment"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Review / Comment
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share how the web build or VPS deployment performed..."
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                {revError && <p className="text-xs text-rose-400">{revError}</p>}
                {revSuccess && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <Check className="w-4 h-4" />
                    <span>Review published and synced live.</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={revSaving}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-slate-950 sky-cta bg-sky-400 hover:bg-sky-300 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {revSaving ? 'Publishing...' : 'Publish Client Review'}
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* TAB 2: Collaboration Meet System */}
        {activeTab === 'meet' && (
          <motion.div
            key="tab-meet"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left: Book Collaboration Meet */}
            <div className="lg:col-span-6 bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-white">
                Schedule a Client or Team Collaboration Meet
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Book a live session for project discovery, VPS server troubleshooting, or team
                code collaboration. Direct hotline:{' '}
                <strong className="font-mono text-cyan-300">01789020082</strong>.
              </p>

              <form onSubmit={handleMeetingSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="meet-title"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Session Topic
                  </label>
                  <input
                    id="meet-title"
                    type="text"
                    value={meetTitle}
                    onChange={(e) => setMeetTitle(e.target.value)}
                    placeholder="e.g. CloudPanel Migration & Laravel API Sync"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="meet-type"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Meeting Type
                    </label>
                    <select
                      id="meet-type"
                      value={meetType}
                      onChange={(e) =>
                        setMeetType(e.target.value as PublicMeeting['meetType'])
                      }
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Discovery Call">Discovery Call</option>
                      <option value="VPS Emergency Rescue">VPS Emergency Rescue</option>
                      <option value="Code & Architecture Sync">
                        Code & Architecture Sync
                      </option>
                      <option value="Team Collaboration">Team Collaboration</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="meet-platform"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Platform
                    </label>
                    <select
                      id="meet-platform"
                      value={meetPlatform}
                      onChange={(e) =>
                        setMeetPlatform(e.target.value as PublicMeeting['platform'])
                      }
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Google Meet">Google Meet</option>
                      <option value="Zoom">Zoom</option>
                      <option value="WhatsApp Call">WhatsApp Call</option>
                      <option value="Phone (01789020082)">Phone (01789020082)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="meet-name"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Your Name
                    </label>
                    <input
                      id="meet-name"
                      type="text"
                      value={meetName}
                      onChange={(e) => setMeetName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="meet-contact"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Email or WhatsApp (Private)
                    </label>
                    <input
                      id="meet-contact"
                      type="text"
                      value={meetContact}
                      onChange={(e) => setMeetContact(e.target.value)}
                      placeholder="Kept private on server"
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="meet-date"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Date
                    </label>
                    <input
                      id="meet-date"
                      type="date"
                      value={meetDate}
                      onChange={(e) => setMeetDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="meet-slot"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Time Slot
                    </label>
                    <select
                      id="meet-slot"
                      value={meetSlot}
                      onChange={(e) => setMeetSlot(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="10:00 – 10:45">10:00 – 10:45</option>
                      <option value="14:00 – 14:45">14:00 – 14:45</option>
                      <option value="16:00 – 16:45">16:00 – 16:45</option>
                      <option value="20:00 – 20:45">20:00 – 20:45</option>
                      <option value="22:00 – 22:45">22:00 – 22:45</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="meet-tz"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Timezone
                    </label>
                    <select
                      id="meet-tz"
                      value={meetTimezone}
                      onChange={(e) => setMeetTimezone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="UTC+6 (Dhaka)">UTC+6 (Dhaka)</option>
                      <option value="UTC+0 (London)">UTC+0 (London)</option>
                      <option value="UTC-5 (US East)">UTC-5 (US East)</option>
                      <option value="UTC-8 (US West)">UTC-8 (US West)</option>
                      <option value="UTC+4 (Dubai)">UTC+4 (Dubai)</option>
                    </select>
                  </div>
                </div>

                {meetError && <p className="text-xs text-rose-400">{meetError}</p>}
                {meetSuccess && (
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <Check className="w-4 h-4" />
                    <span>Collaboration meeting slot confirmed on the docket.</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={meetSaving}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-slate-950 sky-cta bg-sky-400 hover:bg-sky-300 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {meetSaving ? 'Booking Slot...' : 'Confirm Collaboration Meet'}
                </button>
              </form>
            </div>

            {/* Right: Upcoming Confirmed Collaboration Schedule */}
            <div className="lg:col-span-6 space-y-4">
              <MagicCard
                variant="dark"
                accent="cyan"
                className="bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-sky-400/15 pb-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      Upcoming Collaboration Docket
                    </h3>
                    <p className="text-xs text-slate-300">
                      Real-time confirmed sessions (private contact details remain server-only)
                    </p>
                  </div>
                  <Calendar className="w-5 h-5 text-cyan-300 shrink-0" />
                </div>

                <div className="mt-4 divide-y divide-sky-400/10">
                  {meetings.map((meet) => (
                    <div key={meet.id} className="py-4 first:pt-2 last:pb-0 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <span className="font-medium text-cyan-300">{meet.meetType}</span>
                        <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                          {meet.status}
                        </span>
                      </div>
                      <div className="font-semibold text-sm sm:text-base text-white">
                        {meet.title}
                      </div>
                      <div className="text-xs text-slate-300 flex flex-wrap items-center gap-2 font-mono tabular-nums">
                        <span>{meet.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{meet.timeSlot}</span>
                        <span aria-hidden="true">·</span>
                        <span>{meet.timezone}</span>
                      </div>
                      <div className="text-xs text-slate-400">
                        With {meet.requesterName} · {meet.platform}
                      </div>
                    </div>
                  ))}
                </div>
              </MagicCard>
            </div>
          </motion.div>
        )}

        {/* TAB 3: Real-Time Client & Team Dev Chat */}
        {activeTab === 'chat' && (
          <motion.div
            key="tab-chat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
          >
            {/* Channel List */}
            <div className="lg:col-span-4 bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-5 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Collaboration Channels
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  Real-time WebSocket rooms shared across clients and team developers.
                </p>

                <div className="mt-4 space-y-2">
                  {CHAT_ROOMS.map((room) => {
                    const isSelected = activeRoom === room.id;
                    const count = chatMessages.filter((m) => m.roomId === room.id).length;
                    return (
                      <button
                        key={room.id}
                        type="button"
                        onClick={() => setActiveRoom(room.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0F244D] border-sky-400 text-white'
                            : 'bg-[#061024] border-sky-400/15 text-slate-300 hover:border-sky-400/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm">{room.label}</span>
                          <span className="font-mono text-xs text-sky-300 tabular-nums">
                            {count}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                          {room.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-sky-400/15 pt-4 space-y-3">
                <div className="text-xs font-semibold text-slate-200">
                  Your Chat Identity
                </div>
                <input
                  type="text"
                  value={chatName}
                  onChange={(e) => setChatName(e.target.value)}
                  placeholder="Enter your name"
                  aria-label="Your chat display name"
                  className="w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <select
                  value={chatRole}
                  onChange={(e) => setChatRole(e.target.value as ParticipantRole)}
                  aria-label="Your participant role"
                  className="w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="Client">Client</option>
                  <option value="Developer">Developer</option>
                  <option value="Team Partner">Team Partner</option>
                </select>
              </div>
            </div>

            {/* Active Room Stream */}
            <div className="lg:col-span-8 bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl flex flex-col min-h-[460px] max-h-[600px]">
              <div className="border-b border-sky-400/15 px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {CHAT_ROOMS.find((r) => r.id === activeRoom)?.label}
                  </h3>
                  <p className="text-xs text-slate-300">
                    {CHAT_ROOMS.find((r) => r.id === activeRoom)?.description}
                  </p>
                </div>
                <span className="text-xs font-mono text-sky-300 tabular-nums shrink-0">
                  {roomMessages.length} messages
                </span>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {roomMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-[#061024] border border-sky-400/15 rounded-xl p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white">
                        {msg.senderName}{' '}
                        <span className="font-normal text-sky-300">
                          · {msg.senderRole}
                        </span>
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {msg.body}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleChatSubmit}
                className="border-t border-sky-400/15 p-4 space-y-2"
              >
                {chatError && <p className="text-xs text-rose-400">{chatError}</p>}
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={chatBody}
                    onChange={(e) => setChatBody(e.target.value)}
                    placeholder="Write a message to this collaboration room..."
                    className="flex-1 rounded-lg border border-sky-400/20 bg-[#061024] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={chatSending}
                    className="sky-cta inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-60 rounded-lg cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send</span>
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}

        {/* TAB 4: Community Discussion System */}
        {activeTab === 'community' && (
          <motion.div
            key="tab-community"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left: Discussion Feed */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0A1936]/90 border border-sky-400/15 rounded-xl px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      {
                        id: 'all',
                        label: 'All Topics',
                        Icon: LayoutGrid,
                        activeClass: 'bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950',
                        iconColor: 'text-sky-400',
                      },
                      {
                        id: 'Web Development',
                        label: 'Web Development',
                        Icon: Code2,
                        activeClass: 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950',
                        iconColor: 'text-cyan-400',
                      },
                      {
                        id: 'VPS & Panels',
                        label: 'VPS & Panels',
                        Icon: Server,
                        activeClass: 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950',
                        iconColor: 'text-emerald-400',
                      },
                      {
                        id: 'AI Vibe Coding',
                        label: 'AI Vibe Coding',
                        Icon: Sparkles,
                        activeClass: 'bg-gradient-to-r from-indigo-400 to-violet-500 text-slate-950',
                        iconColor: 'text-indigo-400',
                      },
                      {
                        id: 'Client Feedback',
                        label: 'Client Feedback',
                        Icon: MessageCircleHeart,
                        activeClass: 'bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950',
                        iconColor: 'text-amber-400',
                      },
                    ] as const
                  ).map(({ id, label, Icon, activeClass, iconColor }) => {
                    const selected = topicFilter === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setTopicFilter(id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                          selected
                            ? activeClass
                            : 'text-slate-300 hover:bg-[#0D2147] hover:text-white'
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

                <input
                  type="text"
                  value={replyAuthor}
                  onChange={(e) => setReplyAuthor(e.target.value)}
                  placeholder="Your name for replies"
                  aria-label="Your name for community replies"
                  className="rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              {replyError && <p className="text-xs text-rose-400">{replyError}</p>}

              <div className="space-y-4">
                {visiblePosts.map((post) => (
                  <MagicCard
                    key={post.id}
                    variant="dark"
                    accent="indigo"
                    className="bg-[#0A1936]/90 border border-sky-400/15 rounded-2xl p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-400">
                          <span className="font-medium text-indigo-300">{post.topicTag}</span>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {post.authorName} ({post.authorRole})
                          </span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                          {post.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => onUpvotePost(post.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#061024] hover:border-indigo-400 border border-sky-400/20 rounded-lg transition-colors cursor-pointer shrink-0 tabular-nums"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{post.upvotes}</span>
                      </button>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {post.body}
                    </p>

                    {/* Replies */}
                    {post.replies.length > 0 && (
                      <div className="border-t border-sky-400/15 pt-4 space-y-3">
                        {post.replies.map((reply) => (
                          <div
                            key={reply.id}
                            className="bg-[#061024] border border-sky-400/15 rounded-xl p-3.5 text-xs sm:text-sm space-y-1"
                          >
                            <div className="font-semibold text-white">
                              {reply.authorName}{' '}
                              <span className="font-normal text-sky-300">
                                · {reply.authorRole}
                              </span>
                            </div>
                            <p className="text-slate-300 leading-relaxed">{reply.body}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Reply */}
                    <div className="pt-2 flex items-center gap-2">
                      <input
                        type="text"
                        value={replyDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        placeholder="Write a helpful reply..."
                        className="flex-1 rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleReplySubmit(post.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Reply
                      </button>
                    </div>
                  </MagicCard>
                ))}
              </div>
            </div>

            {/* Right: Start Community Thread */}
            <div className="lg:col-span-5 bg-[#0A1936]/90 border border-sky-400/20 rounded-2xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-white">
                Start a Community Discussion
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Ask about React/Vue architecture, Laravel/Node deployment, cPanel/aaPanel/CyberPanel
                setup, or share community tips.
              </p>

              <form onSubmit={handleCommunitySubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="post-topic"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Topic Category
                  </label>
                  <select
                    id="post-topic"
                    value={postTopic}
                    onChange={(e) =>
                      setPostTopic(e.target.value as CommunityPost['topicTag'])
                    }
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="Web Development">Web Development</option>
                    <option value="VPS & Panels">VPS & Panels</option>
                    <option value="AI Vibe Coding">AI Vibe Coding</option>
                    <option value="Client Feedback">Client Feedback</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="post-author"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Your Name
                    </label>
                    <input
                      id="post-author"
                      type="text"
                      value={postAuthor}
                      onChange={(e) => setPostAuthor(e.target.value)}
                      placeholder="e.g. Hasan"
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="post-role"
                      className="block text-xs font-semibold text-slate-200"
                    >
                      Role
                    </label>
                    <select
                      id="post-role"
                      value={postRole}
                      onChange={(e) => setPostRole(e.target.value as ParticipantRole)}
                      className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Client">Client</option>
                      <option value="Developer">Developer</option>
                      <option value="Team Partner">Team Partner</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="post-title"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Discussion Title
                  </label>
                  <input
                    id="post-title"
                    type="text"
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g. Best Nginx caching setup on aaPanel?"
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="post-body"
                    className="block text-xs font-semibold text-slate-200"
                  >
                    Question or Insights
                  </label>
                  <textarea
                    id="post-body"
                    rows={4}
                    value={postBody}
                    onChange={(e) => setPostBody(e.target.value)}
                    placeholder="Share context, stack details, or questions for the community..."
                    className="mt-1 w-full rounded-lg border border-sky-400/20 bg-[#061024] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                {postError && <p className="text-xs text-rose-400">{postError}</p>}

                <button
                  type="submit"
                  disabled={postSaving}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-slate-950 sky-cta bg-sky-400 hover:bg-sky-300 disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {postSaving ? 'Posting...' : 'Post to Community'}
                </button>
              </form>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
}
