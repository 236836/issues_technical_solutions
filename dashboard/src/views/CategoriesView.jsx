import React from "react";

const categoriesData = [
  {
    id: "frontend",
    name: "Frontend Architecture",
    icon: "💻",
    description:
      "React, Vue, state management, hydration mismatches, layout shifts, bundle optimization, and CSS grid bugs.",
    tags: ["React", "SSR", "TypeScript", "Tailwind", "Vite", "Hydration"],
    count: 14,
  },
  {
    id: "backend",
    name: "Backend & APIs",
    icon: "⚙️",
    description:
      "Go (Gin/Fiber), Node.js, REST design, CORS configuration, JWT auth middleware, websockets, and throughput bottlenecks.",
    tags: ["Go", "Gin", "REST API", "JWT", "CORS", "WebSockets"],
    count: 22,
  },
  {
    id: "database",
    name: "Database & Storage",
    icon: "🗄️",
    description:
      "PostgreSQL, Redis caching, indexing strategies, query latency, SCRAM/SASL authentication, and transaction deadlocks.",
    tags: ["PostgreSQL", "Redis", "SQL", "GORM", "Indexing", "Auth"],
    count: 11,
  },
  {
    id: "devops",
    name: "DevOps & Infrastructure",
    icon: "🚀",
    description:
      "Docker containers, CI/CD runners, Kubernetes pod limits, OOM kills, Nginx reverse proxying, and SSL terminations.",
    tags: ["Docker", "Linux", "CI/CD", "Nginx", "Containers", "OOM"],
    count: 9,
  },
];

export function CategoriesView({ onSelectCategory }) {
  function handleCardClick(categoryName) {
    if (onSelectCategory) {
      onSelectCategory(categoryName);
    }
  }

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Issue Categories</h1>
        <p className="text-slate-400 text-sm mt-1">
          Explore technical challenges grouped by domain, architecture tier, and stack.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {categoriesData.map((cat) => (
          <div
            key={cat.id}
            onClick={() => handleCardClick(cat.name)}
            className="bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 hover:border-blue-500/50 rounded-2xl p-6 transition-all cursor-pointer flex flex-col justify-between group shadow-sm hover:shadow-md"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2.5 bg-slate-700/50 rounded-xl group-hover:scale-105 transition-transform">
                    {cat.icon}
                  </span>
                  <div>
                    <h2 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                      {cat.name}
                    </h2>
                    <span className="text-xs text-slate-400">
                      {cat.count} documented issues
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-400 leading-relaxed mb-4">
                {cat.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-5">
                {cat.tags.map((tag) => (
                  <span
                    key={tag}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCardClick(cat.name);
                    }}
                    className="text-xs bg-slate-700/50 hover:bg-blue-600/20 hover:text-blue-300 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom link */}
            <div className="pt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-blue-400 font-semibold group-hover:text-blue-300">
              <span>Browse problems in {cat.name}</span>
              <span className="group-hover:translate-x-1 transition-transform">
                →
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Explicit default export for Home.jsx
export default CategoriesView;