import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import StudioShell from '../components/StudioShell';
import { BLOG_ARTICLES } from '../data/blogArticles';
import { Search, ArrowRight, Clock, Calendar, BookOpen } from 'lucide-react';
import { usePageMeta } from '../lib/usePageMeta';

export default function BlogPage() {
  usePageMeta(
    'GEO, AEO & AI Search Guides | GravityRank Research Journal',
    'Actionable guides on Generative Engine Optimization (GEO), ranking on ChatGPT Search, Perplexity citations, robots.txt for AI crawlers, and JSON-LD schema.',
    '/blog'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['All', 'GEO', 'AI Search', 'Technical SEO', 'Guides'];

  const filteredArticles = useMemo(() => {
    return BLOG_ARTICLES.filter((article) => {
      const matchesCategory = selectedCategory === 'All' || article.category === selectedCategory;
      const matchesSearch = 
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const featuredArticle = BLOG_ARTICLES[0];

  return (
    <StudioShell allowScroll={true}>
      <style>{`
        .blog-wrap{
          width:100%;
          max-width:980px;
          padding:clamp(28px,4vh,44px) 0 72px;
          font-family:var(--font-sans);
        }
        .blog-h1{
          font-family:var(--font-display);
          font-weight:400;
          color:#ffffff;
          font-size:clamp(30px,4.8vw,56px);
          letter-spacing:-0.04em;
          line-height:1.08;
        }
        .blog-sub{
          color:#c4c2c3;
          font-size:clamp(13.5px,1.4vw,15.5px);
          line-height:1.6;
          max-width:580px;
          margin:14px auto 0;
          opacity:0.88;
        }
        .blog-card{
          background:rgba(16,16,18,0.88);
          border:1px solid rgba(255,255,255,0.14);
          border-radius:24px;
          backdrop-filter:blur(16px);
          -webkit-backdrop-filter:blur(16px);
          transition:border-color 0.22s ease, transform 0.22s ease, background 0.22s ease;
        }
        .blog-card:hover{
          border-color:rgba(255,255,255,0.34);
          background:rgba(22,22,26,0.92);
          transform:translateY(-2px);
        }
      `}</style>
      <main className="blog-wrap relative z-10 mx-auto text-white">

        {/* Header Hero */}
        <div className="text-center mb-12 anim" style={{ ['--d' as any]: '0.08s' }}>
          <h1 className="blog-h1">
            The GEO &amp; AI Search Journal
          </h1>
          <p className="blog-sub">
            Deep technical insights, robots.txt crawler architectures, and operational frameworks for getting your product discovered and cited by LLMs.
          </p>
        </div>

        {/* Featured Article Card */}
        {selectedCategory === 'All' && !searchQuery && (
          <div className="mb-12 anim" style={{ ['--d' as any]: '0.16s' }}>
            <div className="blog-card p-6 sm:p-9 group">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-white text-black text-[11px] font-semibold rounded-full">
                      Featured Guide
                    </span>
                    <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredArticle.readTime}
                    </span>
                    <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {featuredArticle.publishDate}
                    </span>
                  </div>

                  <Link to={`/blog/${featuredArticle.slug}`}>
                    <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white group-hover:text-zinc-200 transition-colors leading-tight mb-3">
                      {featuredArticle.title}
                    </h2>
                  </Link>

                  <p className="text-zinc-300 text-sm sm:text-base leading-relaxed mb-6">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <div className="flex items-center gap-3">
                      <img
                        src={featuredArticle.author.avatar}
                        alt={featuredArticle.author.name}
                        className="w-9 h-9 rounded-full object-cover border border-white/20"
                      />
                      <div>
                        <div className="text-sm font-semibold text-white">{featuredArticle.author.name}</div>
                        <div className="text-xs text-zinc-400">{featuredArticle.author.role}</div>
                      </div>
                    </div>

                    <Link
                      to={`/blog/${featuredArticle.slug}`}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white hover:text-zinc-300 group-hover:translate-x-1 transition-all"
                    >
                      Read Guide <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white/[0.04] rounded-2xl p-6 border border-white/10 flex flex-col justify-between h-full min-h-[240px]">
                  <div>
                    <div className="text-[11px] text-zinc-400 uppercase tracking-widest mb-3 font-semibold">Key Topics Included</div>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-white mt-2 flex-shrink-0" />
                        <span>Why traditional 10 blue links are being replaced by synthetic answers</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-white mt-2 flex-shrink-0" />
                        <span>Factual density &amp; semantic entity grounding</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-white mt-2 flex-shrink-0" />
                        <span>Calibrating your site for ChatGPT &amp; Perplexity</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {featuredArticle.tags.map(tag => (
                      <span key={tag} className="text-[11px] bg-white/10 text-zinc-300 px-2.5 py-1 rounded-full border border-white/10 font-medium">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 pb-5 border-b border-white/10">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'bg-zinc-900/80 text-zinc-300 hover:bg-zinc-800 border border-white/12'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search articles &amp; guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-zinc-900/80 border border-white/15 text-white placeholder:text-zinc-500 rounded-full focus:outline-none focus:border-white/50 transition-all font-medium"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="blog-card text-center py-16">
            <BookOpen className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
            <p className="text-zinc-300 font-medium">No articles found matching your query.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-3 text-xs text-white hover:underline font-semibold cursor-pointer"
            >
              Clear filters and view all articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredArticles.map((article) => (
              <article
                key={article.slug}
                className="blog-card p-6 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 bg-white/10 text-zinc-200 text-[11px] font-semibold rounded-full uppercase tracking-wider border border-white/12">
                      {article.category}
                    </span>
                    <span className="text-xs text-zinc-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {article.readTime}
                    </span>
                  </div>

                  <Link to={`/blog/${article.slug}`}>
                    <h3 className="text-lg font-semibold tracking-tight text-white group-hover:text-zinc-200 transition-colors leading-snug mb-2.5">
                      {article.title}
                    </h3>
                  </Link>

                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-5 line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {article.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-[10.5px] bg-white/[0.05] text-zinc-400 px-2.5 py-0.5 rounded-full border border-white/10">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={article.author.avatar}
                        alt={article.author.name}
                        className="w-7 h-7 rounded-full object-cover border border-white/20"
                      />
                      <span className="text-xs font-medium text-zinc-300">{article.author.name}</span>
                    </div>

                    <Link
                      to={`/blog/${article.slug}`}
                      className="text-xs font-semibold text-white hover:text-zinc-300 inline-flex items-center gap-1 group-hover:translate-x-1 transition-all"
                    >
                      Read <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Bottom CTA Banner */}
        <div className="blog-card mt-14 p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="px-3 py-1 bg-white/10 text-white text-[11px] font-semibold rounded-full border border-white/15 uppercase tracking-wider">
              Live GEO Diagnostic
            </span>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-3 text-white">
              Want to see how AI engines cite your domain?
            </h3>
            <p className="text-zinc-400 text-sm mt-2 max-w-xl leading-relaxed">
              Scan your website now. GravityRank checks 10 AI crawlers across robots.txt, schema graph health, and mobile performance in 3 seconds.
            </p>
          </div>
          <Link to="/scan">
            <span className="inline-flex items-center gap-2 bg-white hover:bg-zinc-200 text-black text-sm font-semibold rounded-full px-7 py-3.5 shadow-lg transition-all whitespace-nowrap active:scale-95 cursor-pointer">
              Run Free Audit Now
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>

      </main>
    </StudioShell>
  );
}
