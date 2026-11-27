import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import InteractiveBackground from '../components/InteractiveBackground';
import { BLOG_ARTICLES, BlogArticle } from '../data/blogArticles';
import { Search, ArrowRight, Clock, Calendar, Sparkles, BookOpen, Tag } from 'lucide-react';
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
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-200 text-slate-800 relative">
      <InteractiveBackground />
      <Navbar />

      <main className="relative z-10 pt-32 pb-24 px-6 lg:px-12 max-w-[1440px] mx-auto">
        
        {/* Header Hero */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Search Intelligence & GEO Research
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.15]">
            The <span className="font-serif italic text-emerald-700 bg-emerald-50 px-3 py-0.5 rounded-xl border border-emerald-200/50">GEO & AI Search</span> Journal
          </h1>
          <p className="mt-5 text-slate-600 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto">
            Deep technical insights, robots.txt crawler architectures, and operational frameworks for getting your product discovered and cited by LLMs.
          </p>
        </div>

        {/* Featured Article Card */}
        {selectedCategory === 'All' && !searchQuery && (
          <div className="mb-20">
            <div className="bg-white/80 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-8 sm:p-12 hover:border-emerald-300 transition-all group">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 flex flex-col justify-center">
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full border border-emerald-200">
                      Featured Masterclass
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {featuredArticle.readTime}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {featuredArticle.publishDate}
                    </span>
                  </div>

                  <Link to={`/blog/${featuredArticle.slug}`}>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-tight mb-4">
                      {featuredArticle.title}
                    </h2>
                  </Link>

                  <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
                    {featuredArticle.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-3">
                      <img 
                        src={featuredArticle.author.avatar} 
                        alt={featuredArticle.author.name}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200" 
                      />
                      <div>
                        <div className="text-sm font-semibold text-slate-800">{featuredArticle.author.name}</div>
                        <div className="text-xs text-slate-400">{featuredArticle.author.role}</div>
                      </div>
                    </div>

                    <Link 
                      to={`/blog/${featuredArticle.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800 group-hover:translate-x-1 transition-all"
                    >
                      Read Guide <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-gradient-to-br from-emerald-500/10 via-sky-500/5 to-indigo-500/10 rounded-2xl p-6 sm:p-8 border border-emerald-100 flex flex-col justify-between h-full min-h-[260px]">
                  <div>
                    <div className="text-xs font-mono text-emerald-700 uppercase tracking-widest mb-2 font-semibold">Key Topics Included</div>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                        <span>Why traditional 10 blue links are being replaced by synthetic answers</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                        <span>Factual density & semantic entity grounding</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                        <span>Calibrating your site for ChatGPT & Perplexity</span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {featuredArticle.tags.map(tag => (
                      <span key={tag} className="text-[11px] bg-white text-slate-600 px-2.5 py-1 rounded-md border border-slate-200/80 font-medium">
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
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 pb-6 border-b border-slate-200">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search articles & guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200/90 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="text-center py-20 bg-white/50 rounded-2xl border border-dashed border-slate-200">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 font-medium">No articles found matching your query.</p>
            <button
              onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
              className="mt-3 text-xs text-emerald-600 hover:underline font-semibold"
            >
              Clear filters and view all articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map((article) => (
              <article 
                key={article.slug}
                className="bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200/80 shadow-md shadow-slate-900/5 p-6 flex flex-col justify-between hover:shadow-xl hover:border-emerald-300 transition-all duration-300 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[11px] font-semibold rounded-md uppercase tracking-wider">
                      {article.category}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {article.readTime}
                    </span>
                  </div>

                  <Link to={`/blog/${article.slug}`}>
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug mb-3">
                      {article.title}
                    </h3>
                  </Link>

                  <p className="text-slate-500 text-sm leading-relaxed mb-6 line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {article.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded border border-slate-200/60">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={article.author.avatar} 
                        alt={article.author.name}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200" 
                      />
                      <span className="text-xs font-medium text-slate-700">{article.author.name}</span>
                    </div>

                    <Link 
                      to={`/blog/${article.slug}`}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 group-hover:translate-x-1 transition-all"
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
        <div className="mt-20 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl p-8 sm:p-12 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-semibold rounded-full border border-emerald-500/30 uppercase tracking-wider">
              Live GEO Diagnostic
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold mt-3 text-white">
              Want to see how AI engines cite your domain?
            </h3>
            <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-xl">
              Scan your website now. GravityRank checks 10 AI crawlers across robots.txt, schema graph health, and mobile performance in 3 seconds.
            </p>
          </div>
          <Link to="/sign-in">
            <span className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-full px-6 py-3.5 shadow-lg shadow-emerald-500/30 transition-all whitespace-nowrap active:scale-95 cursor-pointer">
              Run Free Audit Now
              <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  );
}
