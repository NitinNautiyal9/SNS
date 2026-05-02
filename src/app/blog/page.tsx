'use client';
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Icon from '@/components/ui/AppIcon';
import { createClient } from '@/lib/supabase/client';

interface Post {
  id: string;
  slug: string;
  title: string;
  author: string;
  category: string;
  tags: string[];
  status: 'published' | 'draft';
  date: string;
  excerpt: string;
}

const ALL_CATEGORIES = ['All', 'UVM', 'RISC-V', 'Automotive', 'Methodology', 'Training', 'Semiconductor Physics', 'Memory', 'Low Power', 'Protocols', 'AI Hardware', 'Industry News'];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function BlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from('blog_posts')
      .select('id, slug, title, author, category, tags, status, date, excerpt')
      .eq('status', 'published')
      .order('date', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setPosts(
            (data || []).map((row) => ({
              id: row.id,
              slug: row.slug,
              title: row.title,
              author: row.author,
              category: row.category,
              tags: row.tags || [],
              status: row.status as 'published' | 'draft',
              date: row.date,
              excerpt: row.excerpt,
            }))
          );
        }
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch =
        search.trim() === '' ||
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(search.toLowerCase()) ||
        post.author.toLowerCase().includes(search.toLowerCase()) ||
        post.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory, posts]);

  return (
    <main className="bg-background overflow-x-hidden min-h-screen">
      <Header />

      {/* Hero */}
      <section className="pt-28 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,200,255,0.08) 0%, transparent 70%)',
          }}
          aria-hidden="true"
        />
        <div className="container max-w-5xl mx-auto relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-mono uppercase tracking-widest text-primary border border-primary/30 px-3 py-1 rounded-full">
              Technical Blog
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground leading-tight mb-4">
            Insights from the{' '}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(90deg, #00c8ff, #0070f3)' }}
            >
              Verification Lab
            </span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl font-mono leading-relaxed">
            Deep-dives on UVM, RISC-V compliance, automotive safety verification, and the methodologies
            that ship silicon on time.
          </p>
        </div>
      </section>

      {/* Search + Filters */}
      <section className="px-4 sm:px-6 pb-8 sm:pb-10">
        <div className="container max-w-5xl mx-auto space-y-4 sm:space-y-5">
          {/* Search bar */}
          <div className="relative max-w-lg">
            <Icon
              name="MagnifyingGlassIcon"
              size={16}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles, authors, tags…"
              className="w-full pl-10 pr-4 py-3 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors"
              aria-label="Search articles"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1 min-w-[32px] min-h-[32px] flex items-center justify-center"
                aria-label="Clear search"
              >
                <Icon name="XMarkIcon" size={16} />
              </button>
            )}
          </div>

          {/* Category pills — horizontally scrollable on mobile */}
          <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 no-scrollbar">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider border transition-all duration-200 whitespace-nowrap flex-shrink-0 min-h-[36px] ${
                  activeCategory === cat
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Result count */}
          {!loading && (
            <p className="text-xs font-mono text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? 'article' : 'articles'} found
              {activeCategory !== 'All' && ` in ${activeCategory}`}
              {search && ` matching "${search}"`}
            </p>
          )}
        </div>
      </section>

      {/* Post grid */}
      <section className="px-4 pb-24">
        <div className="container max-w-5xl mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-24 gap-3 text-muted-foreground font-mono text-sm">
              <span className="w-5 h-5 border border-primary border-t-transparent rounded-full animate-spin" />
              Loading articles...
            </div>
          ) : error ? (
            <div className="text-center py-24 space-y-3">
              <p className="text-red-400 font-mono text-sm">{error}</p>
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((post, idx) => (
                <article
                  key={post.id}
                  className={`glass-dark rounded-xl border border-border hover:border-primary/40 transition-all duration-300 group flex flex-col ${
                    idx === 0 && filtered.length >= 3 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="p-6 flex flex-col flex-1">
                    {/* Category + date */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono uppercase tracking-widest text-primary border border-primary/30 px-2.5 py-0.5 rounded-full">
                        {post.category}
                      </span>
                      <span className="text-xs font-mono text-muted-foreground">{formatDate(post.date)}</span>
                    </div>

                    {/* Title */}
                    <h2 className="text-lg font-bold text-foreground leading-snug mb-3 group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>

                    {/* Excerpt */}
                    <p className="text-sm text-muted-foreground font-mono leading-relaxed flex-1 mb-4">
                      {post.excerpt}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {post.tags?.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2 py-0.5 rounded border border-border text-muted-foreground font-mono hover:border-primary/40 hover:text-primary transition-colors cursor-pointer"
                          onClick={() => setSearch(tag)}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Footer row */}
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                          <span className="text-xs font-bold text-primary">
                            {post.author?.charAt(0)}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">{post.author}</span>
                      </div>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="flex items-center gap-1.5 text-xs font-mono font-bold text-primary uppercase tracking-wider hover:gap-2.5 transition-all duration-200"
                      >
                        Read article
                        <Icon name="ArrowRightIcon" size={13} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-24 space-y-3">
              <div className="w-14 h-14 rounded-full bg-muted/20 border border-border flex items-center justify-center mx-auto">
                <Icon name="DocumentTextIcon" size={24} className="text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-mono text-sm">No articles match your search.</p>
              <button
                onClick={() => { setSearch(''); setActiveCategory('All'); }}
                className="text-xs font-mono text-primary underline underline-offset-4 hover:no-underline transition-all"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
