import { Link } from "react-router-dom";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";

export function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-brand-50 flex items-center justify-center mx-auto mb-6">
          <FileQuestion size={40} className="text-brand-500" strokeWidth={1.5} />
        </div>

        <div className="font-mono text-6xl font-bold text-brand-600 tabular mb-2">404</div>
        <h1 className="font-serif text-2xl font-bold text-ink-900 mb-2">页面未找到</h1>
        <p className="text-sm text-ink-500 mb-8 leading-relaxed">
          您访问的页面不存在或已被移除,请检查链接是否正确,或返回首页继续浏览。
        </p>

        <div className="flex gap-2 justify-center">
          <Link to="/" className="btn-primary">
            <Home size={16} /> 返回首页
          </Link>
          <button onClick={() => window.history.back()} className="btn-ghost">
            <ArrowLeft size={16} /> 返回上一页
          </button>
        </div>
      </div>
    </div>
  );
}
