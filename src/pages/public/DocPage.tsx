import { useParams, Link } from "react-router-dom";
import { FileText, ChevronRight, BookOpen, ArrowLeft } from "lucide-react";
import { contentService } from "../../services/content";
import { fmtDate } from "../../lib/format";
import { Badge } from "../../components/ui/Badge";
import { EmptyState } from "../../components/ui/EmptyState";

export function DocPage() {
  const { slug } = useParams<{ slug: string }>();
  const doc = slug ? contentService.doc(slug) : null;
  const docs = contentService.docs();

  if (!doc) {
    return (
      <div className="container max-w-7xl py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
          <DocSidebar docs={docs} activeSlug={slug} />
          <div className="card">
            <EmptyState
              title="文档不存在"
              hint="您访问的文档可能已被移除或链接错误,请从左侧列表选择其他文档。"
              icon={<FileText size={40} strokeWidth={1.2} />}
              action={
                <Link to="/docs/help" className="btn-primary btn-sm">
                  查看帮助文档
                </Link>
              }
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-7xl py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        <DocSidebar docs={docs} activeSlug={slug} />
        <div>
          <nav className="text-xs text-ink-400 mb-3 flex items-center gap-1">
            <Link to="/" className="link">首页</Link>
            <ChevronRight size={12} />
            <span>文档中心</span>
            <ChevronRight size={12} />
            <span className="text-ink-600">{doc.title}</span>
          </nav>

          <article className="card p-8">
            <div className="flex items-center gap-2 mb-3">
              <Badge tone="brand">{doc.category}</Badge>
              <span className="text-xs text-ink-400">发布于 {fmtDate(doc.createdAt, false)}</span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-ink-900 mb-6 pb-4 border-b border-ink-100">
              {doc.title}
            </h1>
            <div className="prose prose-sm max-w-none text-ink-700 leading-relaxed whitespace-pre-line">
              {doc.content}
            </div>
          </article>

          <div className="mt-4 flex justify-between">
            <Link to="/" className="btn-ghost btn-sm">
              <ArrowLeft size={14} /> 返回首页
            </Link>
            <Link to="/docs/help" className="btn-ghost btn-sm">
              <BookOpen size={14} /> 帮助中心
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function DocSidebar({ docs, activeSlug }: { docs: ReturnType<typeof contentService.docs>; activeSlug?: string }) {
  return (
    <aside className="card p-4 h-fit lg:sticky lg:top-20">
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-ink-100">
        <BookOpen size={16} className="text-brand-600" />
        <span className="font-serif font-semibold text-ink-800 text-sm">文档中心</span>
      </div>
      <nav className="space-y-0.5">
        {docs.map((d) => (
          <Link
            key={d.id}
            to={`/docs/${d.slug}`}
            className={`block px-3 py-2 rounded text-sm transition-colors ${
              d.slug === activeSlug
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-ink-600 hover:bg-ink-50 hover:text-ink-800"
            }`}
          >
            {d.title}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
