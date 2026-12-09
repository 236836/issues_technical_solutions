import React, { useState, useEffect } from "react";
<<<<<<< HEAD
import {
  ArrowLeft,
  MessageSquare,
  Send,
  Terminal,
  Code,
  Copy,
  Check,
  Clock,
  Layers,
} from "lucide-react";

export default function IssueDetailView({
  issueId,
  currentUser,
  onBack,
}) {
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  const preloadedIssues = [
    {
      id: 1,
      issue_title: "Hydration mismatch error in React 18 with Vite SSR",
      category: "Frontend Architecture",
      priority: "HIGH",
      status: "Open",
      author: "Saeed Ahmad",
      role: "Lead Developer",
      createdAt: new Date().toISOString(),
      primary_language: "JavaScript / React",
      framework_stack: "React 18 / Vite / Tailwind",
      detailed_description:
        "When rendering server-side HTML with Vite SSR and hydrating on client React 18, React throws 'Warning: Text content did not match. Server: ... Client: ...'. This happens because browser-specific objects like localStorage and window were accessed directly during initial render.",
      operating_system: "Windows 11 / Ubuntu 24.04",
      database_cache: "None (Frontend)",
      error_message: "Error: Hydration failed because the initial UI does not match what was rendered on the server.",
      stack_trace: `at throwOnHydrationMismatch (react-dom.development.js:12507)
at tryToClaimNextHydratableInstance (react-dom.development.js:12520)
at updateHostComponent (react-dom.development.js:19825)`,
      code_snippets: [
        {
          title: "Problematic Component",
          language: "javascript",
          code: `// Hydration Error: window accessed during SSR
export default function UserWidget() {
  const token = localStorage.getItem("token"); // Server has no localStorage!
  return <div>Token: {token}</div>;
}`,
        },
      ],
    },
    {
      id: 2,
      issue_title: "CORS preflight request blocked on Gin backend port 8080",
      category: "Backend & APIs",
      priority: "URGENT",
      status: "Open",
      author: "Saeed Ahmad",
      role: "Backend Engineer",
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
      primary_language: "Go",
      framework_stack: "Go 1.23 / Gin / GORM",
      detailed_description:
        "Browser fetch calls from http://localhost:5173 to http://localhost:8080 fail with 'Access to fetch at localhost:8080 from origin localhost:5173 has been blocked by CORS policy'. The OPTIONS preflight request was receiving HTTP 404 instead of 200 OK.",
      operating_system: "Windows 11 PowerShell",
      database_cache: "PostgreSQL 17",
      error_message: "Response to preflight request doesn't pass access control check: No 'Access-Control-Allow-Origin' header.",
      stack_trace: `Failed to load resource: net::ERR_FAILED
OPTIONS http://localhost:8080/api/login 404 (Not Found)`,
      code_snippets: [
        {
          title: "CORS Middleware Solution",
          language: "go",
          code: `r.Use(func(c *gin.Context) {
    c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
    c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
    c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
    if c.Request.Method == "OPTIONS" {
        c.AbortWithStatus(200)
        return
    }
    c.Next()
})`,
        },
      ],
    },
    {
      id: 3,
      issue_title: "PostgreSQL SASL authentication failed on localhost:5432",
      category: "Database & Storage",
      priority: "CRITICAL",
      status: "Open",
      author: "Saeed Ahmad",
      role: "Database Admin",
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
      primary_language: "SQL / Go",
      framework_stack: "PostgreSQL 17 / GORM",
      detailed_description:
        "Go backend fails to connect to local PostgreSQL instance on Windows with password authentication error SASL prep failed. The user credentials from the Linux VPS were accidentally copied into the local Windows .env file.",
      operating_system: "Windows 11 / PostgreSQL 17 Service",
      database_cache: "PostgreSQL 17 on port 5432",
      error_message: "failed SASL auth: FATAL: password authentication failed for user 'postgres'",
      stack_trace: `gorm.io/driver/postgres.Open(postgres://postgres:saeed12345@localhost:5432/pbdevdata)
failed to connect to \`host=localhost user=postgres database=pbdevdata\`: server error`,
      code_snippets: [
        {
          title: "Database Connection Code",
          language: "go",
          code: `dsn := "postgres://postgres:saeed12345@localhost:5432/pbdevdata?sslmode=disable"
db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})`,
        },
      ],
    },
    {
      id: 4,
      issue_title: "Docker container exits with code 137 OOMKilled on Nginx",
      category: "DevOps & Infrastructure",
      priority: "HIGH",
      status: "Open",
      author: "Saeed Ahmad",
      role: "DevOps Engineer",
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
      primary_language: "Docker / Bash",
      framework_stack: "Docker Compose / Nginx Reverse Proxy",
      detailed_description:
        "During high-load testing, the Nginx container suddenly stops and docker inspect reports exit code 137 (Out Of Memory killed).",
      operating_system: "Ubuntu 24.04 LTS (VPS)",
      database_cache: "Redis 7 / Docker",
      error_message: "Container exited with status code 137 (OOMKilled: true)",
      stack_trace: `kernel: Out of memory: Kill process 14221 (nginx) score 852 or sacrifice child
docker[912]: Container exited with status 137`,
      code_snippets: [
        {
          title: "docker-compose.yml memory limits",
          language: "yaml",
          code: `deploy:
  resources:
    limits:
      memory: 512M
    reservations:
      memory: 256M`,
        },
      ],
    },
  ];

  useEffect(() => {
    setLoading(true);

    let userCreated = [];
    const stored = localStorage.getItem("my_created_issues");
    if (stored) {
      try {
        userCreated = JSON.parse(stored);
      } catch (err) {
        userCreated = [];
      }
    }

    const allAvailable = [...userCreated, ...preloadedIssues];
    let found = null;
    for (let i = 0; i < allAvailable.length; i++) {
      if (String(allAvailable[i].id) === String(issueId)) {
        found = allAvailable[i];
        break;
      }
    }

    if (found) {
      setIssue(found);
    } else if (allAvailable.length > 0) {
      setIssue(allAvailable[0]);
    }

    const savedComments = localStorage.getItem("comments_" + issueId);
    if (savedComments) {
      try {
        setComments(JSON.parse(savedComments));
      } catch (e) {
        setComments([]);
      }
    } else {
      setComments([
        {
          id: 1,
          author: "Alex Morgan",
          role: "Senior Architect",
          createdAt: "2 hours ago",
          content:
            "Verified this issue. The root cause is accessing window or storage variables before the client component mounts. Wrapping it in a useEffect or checking typeof window !== 'undefined' resolves it cleanly.",
        },
      ]);
    }
    setLoading(false);
  }, [issueId]);

  function handleAddComment(e) {
    e.preventDefault();
    if (!newComment.trim()) return;

    const newEntry = {
      id: Date.now(),
      author: currentUser?.name || "Developer",
      role: currentUser?.role || "Developer",
      createdAt: "Just now",
      content: newComment.trim(),
    };

    const updated = [...comments, newEntry];
    setComments(updated);
    localStorage.setItem("comments_" + issueId, JSON.stringify(updated));
    setNewComment("");
  }

  function handleCopySnippet(codeText) {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading || !issue) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-3">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-zinc-400">Loading issue details and discussion...</p>
=======
import confetti from "canvas-confetti";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Code,
  ExternalLink,
  Eye,
  FileCode,
  GitFork,
  HelpCircle,
  Link as LinkIcon,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../api";
import { CodeBlock } from "../components/CodeBlock";
import { TerminalLog } from "../components/TerminalLog";
import { ReactionsBar } from "../components/ReactionsBar";
import { SubmitSolutionModal } from "../components/SubmitSolutionModal";
import { ReportModal } from "../components/ReportModal";
import { EditIssueModal } from "../components/EditIssueModal";

export const IssueDetailView = ({
  issueId,
  currentUser,
  onBack,
  onSelectIssue,
  onSelectUser,
}) => {
  const [issue, setIssue] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [comments, setComments] = useState([]);
  const [relatedIssues, setRelatedIssues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals & UI states
  const [showSolutionModal, setShowSolutionModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [reportTarget, setReportTarget] = useState({
    type: "issue",
    id: "",
    title: "",
  });

  // Duplicate modal
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [duplicateTargetId, setDuplicateTargetId] = useState("");

  // Comment input state
  const [newCommentContent, setNewCommentContent] = useState("");
  const [replyingToCommentId, setReplyingToCommentId] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // Status changing state
  const [changingStatus, setChangingStatus] = useState(false);

  const loadAllData = async () => {
    try {
      const [issueData, sols, comms, rels, bms, cats] = await Promise.all([
        api.getIssue(issueId),
        api.getSolutions(issueId),
        api.getComments(issueId),
        api.getRelatedIssues(issueId),
        api.getBookmarks(),
        api.getCategories ? api.getCategories() : Promise.resolve([]),
      ]);
      setIssue(issueData);
      setSolutions(sols);
      setComments(comms);
      setRelatedIssues(rels);
      setCategories(cats || []);
      setIsBookmarked(bms.some((b) => b.issueId === issueId));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [issueId]);

  if (loading || !issue) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto" />
        <p className="text-xs text-slate-400 font-mono">
          Loading issue details and discussion...
        </p>
>>>>>>> origin/main
      </div>
    );
  }

<<<<<<< HEAD
  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Issues
        </button>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/70 text-emerald-400 border border-emerald-800">
            {issue.status || "Open"}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/70 text-rose-400 border border-rose-800 uppercase">
            {issue.priority || "Normal"}
          </span>
        </div>
      </div>

      {/* Main Issue Header Card */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-indigo-400 font-semibold">
            <Layers className="w-4 h-4" />
            <span>{issue.category || "Engineering Problem"}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            #{issue.id} — {issue.issue_title || issue.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 pt-1">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[11px] text-white font-bold">
                {(issue.author || "D").charAt(0).toUpperCase()}
              </div>
              <span className="text-zinc-200 font-medium">{issue.author || "Developer"}</span>
              <span className="text-zinc-500">({issue.role || "Developer"})</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span>{new Date(issue.createdAt || Date.now()).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Detailed Problem Description */}
        <div className="pt-4 border-t border-zinc-900">
          <h3 className="text-xs font-bold uppercase text-zinc-400 mb-2">
            Detailed Problem Description
          </h3>
          <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
            {issue.detailed_description || issue.description || "No detailed description provided."}
          </p>
        </div>

        {/* Environment Specs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs">
          <div>
            <span className="text-zinc-500 block mb-0.5">Language / Stack</span>
            <span className="text-white font-medium">{issue.primary_language || issue.framework_stack || "Go / React"}</span>
          </div>
          <div>
            <span className="text-zinc-500 block mb-0.5">Operating System</span>
            <span className="text-white font-medium">{issue.operating_system || "Windows 11 / Linux"}</span>
          </div>
          <div>
            <span className="text-zinc-500 block mb-0.5">Database / Cache</span>
            <span className="text-white font-medium">{issue.database_cache || "PostgreSQL 17"}</span>
          </div>
        </div>

        {/* Error Message & Stack Trace */}
        {issue.error_message && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase text-rose-400 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5" />
              Error Message & Stack Trace
            </h3>
            <div className="p-3 rounded-xl bg-black border border-rose-950/80 text-xs font-mono text-rose-300 overflow-x-auto">
              <p className="font-bold text-rose-400 mb-1">{issue.error_message}</p>
              {issue.stack_trace && (
                <pre className="text-zinc-400 text-[11px] whitespace-pre-wrap">
                  {issue.stack_trace}
                </pre>
              )}
            </div>
          </div>
        )}

        {/* Code Snippets Section */}
        {issue.code_snippets && issue.code_snippets.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase text-indigo-400 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5" />
              Code Snippets
            </h3>
            {issue.code_snippets.map((snip, index) => (
              <div key={index} className="rounded-xl border border-zinc-800 bg-zinc-900 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-zinc-950 border-b border-zinc-800 text-xs">
                  <span className="font-medium text-zinc-300">{snip.title || "Snippet"}</span>
                  <button
                    type="button"
                    onClick={() => handleCopySnippet(snip.code)}
                    className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white transition"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-emerald-400 overflow-x-auto bg-black">
                  {snip.code}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Discussion Section */}
      <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-400" />
            Discussion & Verified Solutions ({comments.length})
          </h2>
        </div>

        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] text-white font-bold">
                    {comment.author.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-white">{comment.author}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                    {comment.role}
                  </span>
                </div>
                <span className="text-[11px] text-zinc-500">{comment.createdAt}</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed pl-8">
                {comment.content}
              </p>
            </div>
          ))}
        </div>

        {/* Add Comment Form */}
        <form onSubmit={handleAddComment} className="space-y-3 pt-3 border-t border-zinc-900">
          <label className="block text-xs font-semibold uppercase text-zinc-400">
            Post an Answer or Technical Comment
          </label>
          <textarea
            required
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Suggest a fix, explain the stack trace, or share code..."
            className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer shadow-lg shadow-indigo-600/30"
            >
              <Send className="w-3.5 h-3.5" />
              Post Comment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export { IssueDetailView };
=======
  // Permission check: allows author or admin (case-insensitive) to edit
  const canEdit =
    currentUser &&
    (currentUser.role?.toLowerCase() === "admin" ||
      currentUser.id === issue.authorId ||
      currentUser.id === issue.author?.id ||
      currentUser.username === issue.author?.username);

  const handleToggleBookmark = async () => {
    if (!issue) return;
    const res = await api.toggleBookmark(issue.id);
    setIsBookmarked(res.bookmarked);
  };

  const handleStatusChange = async (newStatus) => {
    if (!issue) return;
    setChangingStatus(true);
    try {
      const updated = await api.updateIssueStatus(issue.id, newStatus);
      setIssue(updated);
    } catch (e) {
      console.error("Failed to change status", e);
    } finally {
      setChangingStatus(false);
    }
  };

  const handleAcceptSolution = async (solId) => {
    try {
      const res = await api.acceptSolution(solId);
      if (res && res.issue) {
        setIssue(res.issue);
        const sols = await api.getSolutions(issueId);
        setSolutions(sols);

        if (res.solution?.isAccepted) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ["#10B981", "#6366F1", "#F59E0B"],
          });
        }
      }
    } catch (e) {
      console.error("Failed to accept solution", e);
    }
  };

  const handleDeleteSolution = async (solId) => {
    if (!confirm("Are you sure you want to delete this solution?")) return;
    await api.deleteSolution(solId);
    loadAllData();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;
    setSubmittingComment(true);
    try {
      await api.createComment(issueId, newCommentContent);
      setNewCommentContent("");
      const updatedComments = await api.getComments(issueId);
      setComments(updatedComments);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleAddReply = async (parentCommentId) => {
    if (!replyContent.trim()) return;
    try {
      await api.createComment(issueId, replyContent, parentCommentId);
      setReplyContent("");
      setReplyingToCommentId(null);
      const updatedComments = await api.getComments(issueId);
      setComments(updatedComments);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm("Delete comment?")) return;
    await api.deleteComment(commentId);
    const updated = await api.getComments(issueId);
    setComments(updated);
  };

  const handleMarkDuplicate = async () => {
    if (!duplicateTargetId.trim() || !issue) return;
    try {
      const updated = await api.markDuplicate(
        issue.id,
        duplicateTargetId.trim(),
      );
      setIssue(updated);
      setShowDuplicateModal(false);
    } catch (e) {
      alert("Could not link duplicate: check issue ID.");
    }
  };

  const handleDeleteIssue = async () => {
    if (!issue) return;
    if (
      !confirm("Permanently delete this issue? This action cannot be undone.")
    )
      return;
    await api.deleteIssue(issue.id);
    onBack();
  };

  const acceptedSolution = solutions.find((s) => s.isAccepted);
  const otherSolutions = solutions.filter((s) => !s.isAccepted);

  return (
    <div className="space-y-6 pb-16">
      {/* Top Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Issues</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Edit Issue Button */}
          {canEdit && (
            <button
              onClick={() => setShowEditModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white transition-colors cursor-pointer shadow-md shadow-indigo-600/20"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Issue</span>
            </button>
          )}

          {/* Quick Mark as Solved Button for Owner/Admin */}
          {canEdit && issue.status !== "solved" && (
            <button
              onClick={() => handleStatusChange("solved")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark Solved</span>
            </button>
          )}

          {/* Quick Disable / Close Button for Owner/Admin */}
          {canEdit && issue.status !== "closed" && (
            <button
              onClick={() => handleStatusChange("closed")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
            >
              <span>Disable Issue</span>
            </button>
          )}

          {/* Status Change Dropdown */}
          {canEdit && (
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700/80 rounded-xl px-2.5 py-1.5 text-xs">
              <span className="text-[11px] text-slate-400">Status:</span>
              <select
                disabled={changingStatus}
                value={issue.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="open">Open</option>
                <option value="in_discussion">In Discussion</option>
                <option value="solved">Solved</option>
                <option value="closed">Closed / Disabled</option>
                <option value="reopened">Reopened</option>
              </select>
            </div>
          )}

          {/* Bookmark Button */}
          <button
            onClick={handleToggleBookmark}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
              isBookmarked
                ? "bg-amber-400/15 border-amber-400/40 text-amber-300"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-400" : ""}`}
            />
            <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
          </button>

          {/* Mark as Duplicate */}
          {canEdit && (
            <button
              onClick={() => setShowDuplicateModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Mark Duplicate</span>
            </button>
          )}

          {/* Report Button */}
          <button
            onClick={() => {
              setReportTarget({
                type: "issue",
                id: issue.id,
                title: issue.title,
              });
              setShowReportModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950/30 border border-slate-800 hover:border-rose-800/60 text-xs text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Report</span>
          </button>

          {/* Delete Button */}
          {canEdit && (
            <button
              onClick={handleDeleteIssue}
              className="p-2 rounded-xl bg-slate-900 hover:bg-rose-900/40 border border-slate-800 hover:border-rose-700 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
              title="Delete Issue"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Duplicate Alert Banner */}
      {issue.duplicateOfId && (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/80 flex items-center justify-between gap-4 text-amber-200 text-xs">
          <div className="flex items-center gap-3">
            <GitFork className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="font-semibold text-amber-300">
                This issue has been marked as a duplicate of issue #
                {issue.duplicateOfId}
              </p>
              <p className="text-slate-300 mt-0.5">
                {issue.duplicateOfTitle ||
                  "Refer to the primary problem thread for verified solutions."}
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectIssue(issue.duplicateOfId)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs shrink-0 cursor-pointer transition-colors"
          >
            View Original Issue &rarr;
          </button>
        </div>
      )}

      {/* Main Issue Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (Left 2 Columns) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Issue Header Card */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 shadow-xl">
            {/* Meta Tags: Status, Priority, Category, ID */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-indigo-400 font-semibold">
                #{issue.id}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  issue.status === "solved"
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                    : issue.status === "in_discussion"
                      ? "bg-amber-500/15 text-amber-300 border border-amber-500/40"
                      : "bg-blue-500/15 text-blue-300 border border-blue-500/40"
                }`}
              >
                {(issue.status || "open").replace("_", " ")}
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/30">
                Priority: {issue.priority || "Normal"}
              </span>
              <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700">
                {(issue.categoryId || "").replace("cat-", "")}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
              {issue.title}
            </h1>

            {/* Author bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-slate-800/80 text-xs text-slate-400">
              <div
                onClick={() => onSelectUser(issue.authorId)}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <img
                  src={
                    issue.author?.avatar ||
                    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                  }
                  alt={issue.author?.name || "Author"}
                  className="w-9 h-9 rounded-full object-cover border border-slate-700 group-hover:ring-2 group-hover:ring-indigo-500 transition-all"
                />

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                      {issue.author?.name}
                    </span>
                    <span className="text-[10px] font-mono text-amber-400">
                      ★ {issue.author?.reputation || 0} rep
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {issue.author?.department || "Engineering"} • Created{" "}
                    {new Date(issue.createdAt || Date.now()).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{issue.views || 0} views</span>
                </span>
                <span className="flex items-center gap-1.5 text-indigo-300">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{comments.length} comments</span>
                </span>
              </div>
            </div>

            {/* Description Body */}
            <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-sans">
              {issue.description}
            </div>

            {/* Technology & Tags */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {issue.technology && (
                <span className="px-2.5 py-1 rounded-lg bg-indigo-950/60 text-indigo-300 text-xs font-mono font-medium border border-indigo-800/50">
                  {issue.technology}
                </span>
              )}
              {issue.tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium border border-slate-700/60"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Reactions Bar on Issue */}
            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <ReactionsBar
                entityType="issue"
                entityId={issue.id}
                reactions={issue.reactions}
                currentUserId={currentUser?.id || "usr-admin"}
                onReactionChange={(newReactions) => {
                  setIssue({ ...issue, reactions: newReactions });
                }}
              />
            </div>
          </div>

          {/* Environment Information Card */}
          {issue.environment && (
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Environment & Infrastructure Specifications
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                {issue.environment.os && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[11px] text-slate-500 block">
                      Operating System
                    </span>
                    <span className="font-mono text-slate-200 font-medium">
                      {issue.environment.os}
                    </span>
                  </div>
                )}
                {issue.environment.languageVersion && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[11px] text-slate-500 block">
                      Language Version
                    </span>
                    <span className="font-mono text-slate-200 font-medium">
                      {issue.environment.languageVersion}
                    </span>
                  </div>
                )}
                {issue.environment.frameworkVersion && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[11px] text-slate-500 block">
                      Framework Version
                    </span>
                    <span className="font-mono text-slate-200 font-medium">
                      {issue.environment.frameworkVersion}
                    </span>
                  </div>
                )}
                {issue.environment.database && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[11px] text-slate-500 block">
                      Database / Cache
                    </span>
                    <span className="font-mono text-slate-200 font-medium">
                      {issue.environment.database}
                    </span>
                  </div>
                )}
                {issue.environment.browser && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[11px] text-slate-500 block">
                      Browser
                    </span>
                    <span className="font-mono text-slate-200 font-medium">
                      {issue.environment.browser}
                    </span>
                  </div>
                )}
                {issue.environment.other && (
                  <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[11px] text-slate-500 block">
                      Other Runtimes
                    </span>
                    <span className="font-mono text-slate-200 font-medium">
                      {issue.environment.other}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error & Stack Trace Section */}
          {issue.errorDetails &&
            (issue.errorDetails.message ||
              issue.errorDetails.terminalOutput ||
              issue.errorDetails.stackTrace) && (
              <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Error Diagnostics & Stack Logs
                </h3>

                {issue.errorDetails.message && (
                  <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/60 font-mono text-xs text-rose-200 leading-relaxed">
                    <span className="text-rose-400 font-bold mr-2">
                      [ERROR]
                    </span>
                    {issue.errorDetails.message}
                  </div>
                )}

                {issue.errorDetails.terminalOutput && (
                  <TerminalLog
                    title="Terminal / Console Output"
                    content={issue.errorDetails.terminalOutput}
                    type="output"
                  />
                )}

                {issue.errorDetails.stackTrace && (
                  <TerminalLog
                    title="Stack Trace"
                    content={issue.errorDetails.stackTrace}
                    type="trace"
                  />
                )}
              </div>
            )}

          {/* Expected vs Actual Behavior & Steps to Reproduce */}
          {(issue.expectedBehavior ||
            issue.actualBehavior ||
            issue.stepsToReproduce) && (
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Reproduction & Behavior Analysis
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {issue.expectedBehavior && (
                  <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-900/50 space-y-1">
                    <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Expected Behavior
                    </span>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {issue.expectedBehavior}
                    </p>
                  </div>
                )}

                {issue.actualBehavior && (
                  <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-900/50 space-y-1">
                    <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Actual Behavior
                    </span>
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {issue.actualBehavior}
                    </p>
                  </div>
                )}
              </div>

              {issue.stepsToReproduce && (
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5 text-xs">
                  <span className="font-semibold text-slate-300">
                    Steps to Reproduce:
                  </span>
                  <div className="text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                    {issue.stepsToReproduce}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Code Snippets Section */}
          {issue.codeSnippets && issue.codeSnippets.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
                <Code className="w-4 h-4" />
                Problem Code Snippets
              </h3>
              {issue.codeSnippets.map((snippet) => (
                <CodeBlock
                  key={snippet.id}
                  title={snippet.title}
                  language={snippet.language}
                  code={snippet.code}
                />
              ))}
            </div>
          )}

          {/* Attachments Section */}
          {issue.attachments && issue.attachments.length > 0 && (
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Attachments & Screenshots
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {issue.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  >
                    {att.type?.startsWith("image/") ? (
                      <img
                        src={att.url}
                        alt={att.name}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                        <FileCode className="w-6 h-6" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-200 truncate">
                        {att.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {((att.size || 0) / 1024).toFixed(1)} KB
                      </p>
                      <a
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1 mt-0.5"
                      >
                        <span>View Attachment</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
               SOLUTIONS SECTION
            ═══════════════════════════════════════════════════════════════════════ */}
          <div className="space-y-6 pt-4 border-t-2 border-indigo-500/30">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Technical Solutions ({solutions.length})
                  </h2>
                </div>
                <p className="text-xs text-slate-400">
                  Peer-reviewed technical resolutions, code snippets, and configuration fixes.
                </p>
              </div>

              <button
                onClick={() => setShowSolutionModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 cursor-pointer transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Provide Solution</span>
              </button>
            </div>

            {/* Accepted Solution Highlight Banner */}
            {acceptedSolution && (
              <div className="rounded-2xl border-2 border-emerald-500/80 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-900 p-6 space-y-4 shadow-xl relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/30 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1.5 rounded-xl bg-emerald-500 text-slate-950">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                        Accepted Solution
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Verified by {acceptedSolution.acceptedByName || "Issue Owner"} on{" "}
                        {new Date(
                          acceptedSolution.acceptedAt || acceptedSolution.updatedAt || Date.now()
                        ).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      +25 Reputation
                    </span>
                    {canEdit && (
                      <button
                        onClick={() => handleAcceptSolution(acceptedSolution.id)}
                        className="text-xs text-slate-400 hover:text-rose-400 cursor-pointer px-2 py-1 rounded hover:bg-slate-800"
                        title="Unaccept solution"
                      >
                        Unmark
                      </button>
                    )}
                  </div>
                </div>

                {/* Solution Author */}
                <div className="flex items-center gap-3">
                  <img
                    src={
                      acceptedSolution.author?.avatar ||
                      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100"
                    }
                    alt={acceptedSolution.author?.name || "Author"}
                    className="w-8 h-8 rounded-full object-cover border border-emerald-500/50"
                  />

                  <div>
                    <span className="text-xs font-bold text-slate-100">
                      {acceptedSolution.author?.name}
                    </span>
                    <p className="text-[11px] text-slate-400">
                      {acceptedSolution.author?.department} •{" "}
                      {acceptedSolution.author?.reputation || 0} rep
                    </p>
                  </div>
                </div>

                {/* Explanation */}
                <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                  {acceptedSolution.explanation}
                </div>

                {/* Solution Code Snippets */}
                {acceptedSolution.codeSnippets?.map((snip) => (
                  <CodeBlock
                    key={snip.id}
                    title={snip.title}
                    language={snip.language}
                    code={snip.code}
                  />
                ))}

                {/* Config Commands */}
                {acceptedSolution.configCommands && (
                  <TerminalLog
                    title="Configuration & Run Commands"
                    content={acceptedSolution.configCommands}
                    type="output"
                  />
                )}

                {/* Links */}
                {acceptedSolution.links && acceptedSolution.links.length > 0 && (
                  <div className="space-y-1 text-xs">
                    <span className="text-slate-400 font-medium">
                      Reference Documentation:
                    </span>
                    <ul className="space-y-1 pl-1">
                      {acceptedSolution.links.map((link, idx) => (
                        <li key={idx}>
                          <a
                            href={link}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-400 hover:underline flex items-center gap-1.5 truncate"
                          >
                            <LinkIcon className="w-3 h-3 shrink-0" />
                            <span>{link}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Reactions on Accepted Solution */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <ReactionsBar
                    entityType="solution"
                    entityId={acceptedSolution.id}
                    reactions={acceptedSolution.reactions}
                    currentUserId={currentUser?.id || "usr-admin"}
                    onReactionChange={(newReactions) => {
                      const updated = solutions.map((s) =>
                        s.id === acceptedSolution.id
                          ? { ...s, reactions: newReactions }
                          : s
                      );
                      setSolutions(updated);
                    }}
                  />
                </div>
              </div>
            )}

            {/* Other Solutions */}
            {otherSolutions.length === 0 && !acceptedSolution ? (
              <div className="p-8 rounded-2xl border border-dashed border-slate-800 text-center space-y-3 bg-slate-900/30">
                <HelpCircle className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-400">
                  No solutions have been proposed yet. Know how to solve this?
                </p>
                <button
                  onClick={() => setShowSolutionModal(true)}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Submit Solution (+10 Rep)
                </button>
              </div>
            ) : (
              otherSolutions.map((sol) => (
                <div
                  key={sol.id}
                  className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4 shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          sol.author?.avatar ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                        }
                        alt={sol.author?.name || "Author"}
                        className="w-7 h-7 rounded-full object-cover border border-slate-700"
                      />

                      <div>
                        <span className="text-xs font-bold text-slate-200">
                          {sol.author?.name}
                        </span>
                        <p className="text-[11px] text-slate-500">
                          {sol.author?.department} • Submitted{" "}
                          {new Date(sol.createdAt || Date.now()).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {canEdit && (
                        <button
                          onClick={() => handleAcceptSolution(sol.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800/60 text-emerald-300 text-xs font-semibold cursor-pointer transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept Solution</span>
                        </button>
                      )}

                      {(currentUser?.id === sol.authorId || canEdit) && (
                        <button
                          onClick={() => handleDeleteSolution(sol.id)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                    {sol.explanation}
                  </div>

                  {sol.codeSnippets?.map((snip) => (
                    <CodeBlock
                      key={snip.id}
                      title={snip.title}
                      language={snip.language}
                      code={snip.code}
                    />
                  ))}

                  {sol.configCommands && (
                    <TerminalLog
                      title="Configuration & Commands"
                      content={sol.configCommands}
                    />
                  )}

                  {/* Reactions on this Solution */}
                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <ReactionsBar
                      entityType="solution"
                      entityId={sol.id}
                      reactions={sol.reactions}
                      currentUserId={currentUser?.id || "usr-admin"}
                      onReactionChange={(newReactions) => {
                        const updated = solutions.map((s) =>
                          s.id === sol.id ? { ...s, reactions: newReactions } : s
                        );
                        setSolutions(updated);
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* ═══════════════════════════════════════════════════════════════════════
               DISCUSSION & COMMENTS SECTION
            ═══════════════════════════════════════════════════════════════════════ */}
          <div className="space-y-5 pt-6 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Developer Discussion ({comments.length})
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Use @username to notify teammates
              </span>
            </div>

            {/* Post a New Comment Box */}
            <form onSubmit={handleAddComment} className="space-y-3">
              <div className="relative rounded-2xl bg-slate-900 border border-slate-800 p-3 focus-within:border-indigo-500 transition-colors">
                <textarea
                  rows={3}
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  placeholder="Join discussion, ask clarifying questions, or mention teammates..."
                  className="w-full bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none leading-relaxed resize-none"
                />

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-2">
                  <span className="text-[11px] text-slate-500">
                    Supports code snippets with ```code```
                  </span>
                  <button
                    type="submit"
                    disabled={submittingComment || !newCommentContent.trim()}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50 transition-all cursor-pointer shadow-md"
                  >
                    <Send className="w-3 h-3" />
                    <span>Comment</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Comments Thread List */}
            <div className="space-y-4">
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-2xl bg-slate-900/70 border border-slate-800 p-4 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={
                          comment.author?.avatar ||
                          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                        }
                        alt={comment.author?.name || "Commenter"}
                        className="w-6 h-6 rounded-full object-cover border border-slate-700"
                      />

                      <span className="font-semibold text-slate-200">
                        {comment.author?.name}
                      </span>
                      <span className="text-slate-500">
                        @{comment.author?.username}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-500">
                        {new Date(comment.createdAt || Date.now()).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setReplyingToCommentId(
                            replyingToCommentId === comment.id ? null : comment.id
                          )
                        }
                        className="text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
                      >
                        Reply
                      </button>
                      {(currentUser?.id === comment.authorId || canEdit) && (
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-slate-500 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-slate-200 leading-relaxed whitespace-pre-wrap pl-1 font-sans">
                    {comment.content}
                  </p>

                  <div className="pt-1 flex items-center justify-between">
                    <ReactionsBar
                      entityType="comment"
                      entityId={comment.id}
                      reactions={comment.reactions}
                      currentUserId={currentUser?.id || "usr-admin"}
                      size="sm"
                    />
                  </div>

                  {/* Inline Reply Form */}
                  {replyingToCommentId === comment.id && (
                    <div className="pt-2 pl-4 border-l-2 border-indigo-500/50 space-y-2">
                      <input
                        type="text"
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder={`Reply to ${comment.author?.name}...`}
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddReply(comment.id);
                        }}
                      />

                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setReplyingToCommentId(null)}
                          className="px-2.5 py-1 text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddReply(comment.id)}
                          className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
                        >
                          Post Reply
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Nested Replies List (1-Level) */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="pl-4 border-l-2 border-slate-800 space-y-2 mt-2">
                      {comment.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="p-2.5 rounded-xl bg-slate-950/60 space-y-1"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-2">
                              <img
                                src={
                                  reply.author?.avatar ||
                                  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                                }
                                alt={reply.author?.name}
                                className="w-5 h-5 rounded-full object-cover"
                              />

                              <span className="font-semibold text-slate-300">
                                {reply.author?.name}
                              </span>
                              <span className="text-slate-500">
                                {new Date(reply.createdAt || Date.now()).toLocaleTimeString(
                                  [],
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }
                                )}
                              </span>
                            </div>
                            {(currentUser?.id === reply.authorId || canEdit) && (
                              <button
                                onClick={() => handleDeleteComment(reply.id)}
                                className="text-slate-500 hover:text-rose-400"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-slate-200 leading-snug pl-1 font-sans">
                            {reply.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Info & Related Issues */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Reported By Developer
            </h4>
            <div className="flex items-center gap-3">
              <img
                src={
                  issue.author?.avatar ||
                  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100"
                }
                alt={issue.author?.name}
                className="w-12 h-12 rounded-full object-cover border border-slate-700"
              />

              <div>
                <h4 className="text-sm font-bold text-white">{issue.author?.name}</h4>
                <p className="text-xs text-slate-400">@{issue.author?.username}</p>
                <p className="text-[11px] text-indigo-400 font-mono mt-0.5">
                  {issue.author?.department || "Engineering"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-xs">
              <div className="p-2 rounded-lg bg-slate-950/60 text-center">
                <span className="text-[10px] text-slate-500 block">Reputation</span>
                <span className="font-bold text-amber-400 font-mono">
                  {issue.author?.reputation || 0}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-slate-950/60 text-center">
                <span className="text-[10px] text-slate-500 block">Role</span>
                <span className="font-bold text-slate-300 uppercase">
                  {issue.author?.role || "Developer"}
                </span>
              </div>
            </div>

            <button
              onClick={() => onSelectUser(issue.authorId)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer transition-colors"
            >
              View Developer Profile &rarr;
            </button>
          </div>

          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-2">
              <FileCode className="w-4 h-4" />
              Related Engineering Issues
            </h4>
            <p className="text-[11px] text-slate-500">
              Matched by common technology tags and category.
            </p>

            {relatedIssues.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No related issues found.</p>
            ) : (
              <div className="space-y-2.5">
                {relatedIssues.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectIssue(rel.id)}
                    className="p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/40 transition-all cursor-pointer text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-slate-500">#{rel.id}</span>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                          rel.status === "solved"
                            ? "text-emerald-400 bg-emerald-950/40"
                            : "text-amber-400 bg-amber-950/40"
                        }`}
                      >
                        {rel.status}
                      </span>
                    </div>
                    <h5 className="font-semibold text-slate-200 line-clamp-2 leading-snug">
                      {rel.title}
                    </h5>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <EditIssueModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        issue={issue}
        categories={categories}
        onIssueUpdated={(updated) => {
          setIssue(updated);
          loadAllData();
        }}
      />

      <SubmitSolutionModal
        isOpen={showSolutionModal}
        onClose={() => setShowSolutionModal(false)}
        issueId={issue.id}
        onSolutionSubmitted={() => loadAllData()}
      />

      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        entityType={reportTarget.type}
        entityId={reportTarget.id}
        entityTitle={reportTarget.title}
      />

      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <GitFork className="w-4 h-4 text-amber-400" />
                Mark Issue as Duplicate
              </h3>
              <button
                onClick={() => setShowDuplicateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enter the ID of the original issue that already contains the discussion or verified solution.
            </p>
            <input
              type="text"
              value={duplicateTargetId}
              onChange={(e) => setDuplicateTargetId(e.target.value)}
              placeholder="e.g. issue-1024"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 font-mono"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDuplicateModal(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={handleMarkDuplicate}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Link as Duplicate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
>>>>>>> origin/main
