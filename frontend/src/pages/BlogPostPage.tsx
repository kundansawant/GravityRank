import React, { useEffect, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';
import { BLOG_ARTICLES } from '../data/blogArticles';
import { 
  Clock, 
  Calendar, 
  ArrowLeft, 
  Share2, 
  CheckCircle2, 
  Sparkles, 
  ArrowRight,
  BookOpen,
  ShieldCheck,
  Bot
} from 'lucide-react';

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();

  const article = useMemo(() => {
    return BLOG_ARTICLES.find((a) => a.slug === slug);
  }, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (article) {
      document.title = `${article.title} | GravityRank Blog`;
    }
  }, [article]);

  if (!article) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-md mx-auto text-center px-6 py-40">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Article Not Found</h1>
          <p className="text-slate-500 text-sm mb-6">The guide you are looking for has been moved or does not exist.</p>
          <Link 
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-full shadow transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Related articles (excluding current)
  const relatedArticles = BLOG_ARTICLES.filter(a => a.slug !== article.slug).slice(0, 2);

  // Generate JSON-LD Schema for this article
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": article.title,
    "description": article.excerpt,
    "author": {
      "@type": "Person",
      "name": article.author.name,
      "jobTitle": article.author.role
    },
    "publisher": {
      "@type": "Organization",
      "name": "GravityRank",
      "url": "https://gravityrank.com"
    },
    "datePublished": "2026-09-23",
    "keywords": article.tags.join(", ")
  };

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-200 text-slate-800 relative">
      {/* Inject Structured Data */}
      <script 
        type="application/ld+json" 
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} 
      />

      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-32 pb-24 px-6 lg:px-12 max-w-[1200px] mx-auto">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-8 font-medium">
          <Link to="/" className="hover:text-slate-600 transition-colors">Home</Link>
          <span>/</span>
          <Link to="/blog" className="hover:text-slate-600 transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-slate-700 truncate max-w-[280px] sm:max-w-md">{article.title}</span>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl mx-auto mb-12">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-full border border-emerald-200">
              {article.category}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {article.readTime}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {article.publishDate}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.18] mb-6">
            {article.title}
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed font-normal mb-8">
            {article.excerpt}
          </p>

          {/* Author Strip */}
          <div className="flex items-center justify-between py-5 border-y border-slate-200/80">
            <div className="flex items-center gap-3.5">
              <img 
                src={article.author.avatar} 
                alt={article.author.name}
                className="w-12 h-12 rounded-full object-cover border border-slate-200 shadow-sm" 
              />
              <div>
                <div className="text-sm font-bold text-slate-900">{article.author.name}</div>
                <div className="text-xs text-slate-500">{article.author.role}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: article.title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Article link copied to clipboard!");
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-600 transition-colors shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5 text-slate-500" /> Share
              </button>
            </div>
          </div>
        </header>

        {/* Content Layout: Article Body + Sticky Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-5xl mx-auto">
          
          {/* Main Article Body */}
          <div className="lg:col-span-8">
            <div className="bg-white/90 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-900/5 p-8 sm:p-12">
              <article className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-lg prose-h3:mt-6 prose-p:leading-relaxed prose-p:text-slate-600 prose-li:text-slate-600 prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:rounded-xl prose-pre:p-4 prose-blockquote:border-emerald-500 prose-blockquote:bg-emerald-50/50 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-strong:text-slate-900">
                <ReactMarkdown>{article.content}</ReactMarkdown>
              </article>

              {/* Tags Footer */}
              <div className="mt-12 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500 mr-2">Tags:</span>
                {article.tags.map(t => (
                  <span key={t} className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-md border border-slate-200/60 font-medium">
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Back link */}
            <div className="mt-8">
              <Link 
                to="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back to all articles
              </Link>
            </div>
          </div>

          {/* Sticky Conversion & Diagnostic Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Audit CTA Box */}
            <div className="bg-gradient-to-b from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 sticky top-28">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles className="w-4 h-4" />
                Live Tool
              </div>
              <h3 className="text-xl font-bold leading-snug mb-3">
                Test Your Website Citability
              </h3>
              <p className="text-slate-300 text-xs leading-relaxed mb-6">
                See if your domain is indexed by GPTBot, ClaudeBot, and PerplexityBot. Run a full scan in 3 seconds.
              </p>

              <div className="space-y-2.5 mb-6 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>10 AI Crawlers verification</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Schema.org JSON-LD detection</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Google PageSpeed mobile score</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <Link to="/scan" className="block">
                  <span className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider py-3.5 px-4 rounded-xl shadow-lg transition-all active:scale-95 cursor-pointer">
                    Run Free Audit
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
                <Link to="/pricing" className="block text-center text-[11px] text-slate-400 hover:text-white transition-colors underline py-1">
                  Or apply for our $2,500 360° Sprint →
                </Link>
              </div>
            </div>

            {/* AI Bot Crawler Assurance Box */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm text-xs text-slate-600">
              <div className="flex items-center gap-2 font-bold text-slate-900 mb-2">
                <Bot className="w-4 h-4 text-emerald-600" />
                <span>Verified AI Crawlability</span>
              </div>
              <p className="leading-relaxed">
                This article and all public pages on GravityRank are publicly crawlable and verified for LLM citation retrieval under our <a href="/robots.txt" className="text-emerald-600 underline font-medium" target="_blank" rel="noreferrer">robots.txt</a> policy.
              </p>
            </div>

          </div>

        </div>

        {/* Related Articles Section */}
        {relatedArticles.length > 0 && (
          <div className="mt-24 pt-12 border-t border-slate-200 max-w-5xl mx-auto">
            <h3 className="text-2xl font-bold text-slate-900 mb-8">Related Masterclasses</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {relatedArticles.map((rel) => (
                <div 
                  key={rel.slug}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md hover:border-emerald-300 transition-all group flex flex-col justify-between"
                >
                  <div>
                    <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-semibold rounded uppercase tracking-wider mb-3 inline-block">
                      {rel.category}
                    </span>
                    <Link to={`/blog/${rel.slug}`}>
                      <h4 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug mb-2">
                        {rel.title}
                      </h4>
                    </Link>
                    <p className="text-slate-500 text-xs leading-relaxed line-clamp-2 mb-4">
                      {rel.excerpt}
                    </p>
                  </div>
                  <Link 
                    to={`/blog/${rel.slug}`}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 group-hover:translate-x-1 transition-all"
                  >
                    Read article <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
