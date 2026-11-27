import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Server, Star, X } from 'lucide-react';
import type { CaseStudy } from '../data/portfolioData';
import type { ProjectReview } from '../types/collaboration';

interface CaseStudyModalProps {
  project: CaseStudy | null;
  reviews: ProjectReview[];
  onClose: () => void;
  onRequestSimilar: (project: CaseStudy) => void;
  onAddProjectReview: (payload: {
    projectId: string;
    projectTitle: string;
    authorName: string;
    authorRole: string;
    company: string;
    rating: number;
    comment: string;
  }) => Promise<void>;
}

export function CaseStudyModal({
  project,
  reviews,
  onClose,
  onRequestSimilar,
  onAddProjectReview,
}: CaseStudyModalProps) {
  const [authorName, setAuthorName] = useState('');
  const [company, setCompany] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [posted, setPosted] = useState(false);

  useEffect(() => {
    setError(null);
    setPosted(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const projectReviews = reviews.filter((r) => r.projectId === project.id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPosted(false);
    setSaving(true);
    try {
      await onAddProjectReview({
        projectId: project.id,
        projectTitle: project.title,
        authorName,
        authorRole: 'Project Reviewer',
        company: company || 'Client Visitor',
        rating,
        comment,
      });
      setAuthorName('');
      setCompany('');
      setRating(5);
      setComment('');
      setPosted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save comment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#030816]/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[#0A1936] text-slate-100 border border-sky-400/20 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#0A1936]/95 backdrop-blur-xs border-b border-sky-400/15 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300 truncate">
            <span className="text-sky-400">{project.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.client}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-sky-400/25 text-slate-200 hover:bg-[#061024] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h3
              id="case-study-modal-title"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
            >
              {project.title}
            </h3>
            <p className="mt-2 text-base text-slate-300 leading-relaxed tracking-wide">
              {project.summary}
            </p>
          </div>

          {project.visualType === 'photo' && project.image ? (
            <div className="overflow-hidden rounded-xl border border-sky-400/20 bg-[#061024] aspect-4/3 max-h-80 w-full">
              <img
                src={project.image}
                alt={project.imageAlt ?? project.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-sky-400/20 bg-[#061024] text-slate-100 p-6 font-mono text-xs sm:text-sm space-y-3">
              <div className="flex items-center gap-2 text-sky-400">
                <Server className="w-4 h-4 shrink-0" />
                <span>Production Server & Stack Topology</span>
              </div>
              <div className="text-slate-300 leading-relaxed">
                {project.serverEnvironment}
              </div>
              <div className="pt-2 border-t border-sky-400/15 text-slate-400">
                Stack: {project.stack.join(' · ')}
              </div>
            </div>
          )}

          {/* Quantified Outcomes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-y border-sky-400/15 py-5">
            {project.outcomes.map((item) => (
              <div key={item.label}>
                <div className="font-display text-2xl font-bold text-sky-300 tabular-nums">
                  {item.value}
                </div>
                <div className="mt-1 text-xs text-slate-400">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-semibold text-white">The Challenge</h4>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {project.challenge}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">
                Architecture & Delivery
              </h4>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {project.solution}
              </p>
            </div>
          </div>

          <div className="bg-[#061024] border border-sky-400/20 rounded-xl p-4 space-y-2">
            <div className="text-xs font-semibold text-sky-400">
              Hosting & Runtime Environment
            </div>
            <div className="text-sm font-mono text-slate-200">
              {project.serverEnvironment}
            </div>
            <div className="text-xs text-slate-400 pt-1">
              Technologies: {project.stack.join(' · ')}
            </div>
          </div>

          {/* Project Client Comments & Reviews Inside Modal */}
          <div className="border-t border-sky-400/15 pt-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-lg font-bold text-white">
                Client Comments & Reviews ({projectReviews.length})
              </h4>
            </div>

            {projectReviews.length > 0 && (
              <div className="space-y-3">
                {projectReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#061024] border border-sky-400/15 rounded-xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>
                        <strong className="text-white">{rev.authorName}</strong> ·{' '}
                        {rev.company}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-sky-300 font-semibold tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      “{rev.comment}”
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="bg-[#061024] border border-sky-400/15 rounded-xl p-4 space-y-3"
            >
              <div className="text-xs font-semibold text-white">
                Add a Comment or Review on This Project
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company or role (optional)"
                  className="rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-mono text-slate-400">
                  {rating}.0 / 5.0
                </span>
              </div>

              <textarea
                rows={2}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write your feedback or question about this project..."
                className="w-full rounded-lg border border-sky-400/20 bg-[#0A1936] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />

              {error && <p className="text-xs text-rose-400">{error}</p>}
              {posted && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                  <Check className="w-4 h-4" />
                  <span>Comment added.</span>
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {saving ? 'Posting...' : 'Post Comment'}
              </button>
            </form>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={() => onRequestSimilar(project)}
              className="sky-cta inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <span>Request Similar Build</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Back to Portfolio
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
