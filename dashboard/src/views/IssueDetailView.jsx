import React, { useState, useEffect } from "react";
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
      </div>
    );
  }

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