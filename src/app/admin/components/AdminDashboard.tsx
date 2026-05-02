'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';
import AdminBlogManager from './AdminBlogManager';
import AdminJobsManager from './AdminJobsManager';
import AdminCaseStudiesManager from './AdminCaseStudiesManager';
import AdminTeamManager from './AdminTeamManager';
import AdminInquiries from './AdminInquiries';
import AdminNewsletterManager from './AdminNewsletterManager';
import AdminEnrollmentsManager from './AdminEnrollmentsManager';
import AdminCommentsManager from './AdminCommentsManager';
import { createClient } from '@/lib/supabase/client';

type AdminTab = 'dashboard' | 'blog' | 'jobs' | 'cases' | 'team' | 'inquiries' | 'newsletter' | 'enrollments' | 'comments';

const navItems: { id: AdminTab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'HomeIcon' },
  { id: 'blog', label: 'Blog Posts', icon: 'DocumentTextIcon' },
  { id: 'jobs', label: 'Job Listings', icon: 'BriefcaseIcon' },
  { id: 'cases', label: 'Case Studies', icon: 'FolderOpenIcon' },
  { id: 'team', label: 'Team Members', icon: 'UserGroupIcon' },
  { id: 'inquiries', label: 'Inquiries', icon: 'EnvelopeIcon' },
  { id: 'newsletter', label: 'Newsletter', icon: 'MegaphoneIcon' },
  { id: 'enrollments', label: 'Enrollments', icon: 'AcademicCapIcon' },
  { id: 'comments', label: 'Comments', icon: 'ChatBubbleLeftRightIcon' },
];

interface DashMetrics {
  totalSubscribers: number;
  pendingInquiries: number;
  pendingApplications: number;
  pendingEnrollments: number;
  publishedBlogs: number;
  publishedCaseStudies: number;
  recentInquiries: { id: string; name: string; company: string; service: string; created_at: string }[];
  recentEnrollments: { id: string; name: string; program: string; created_at: string }[];
  recentApplications: { id: string; name: string; position: string; created_at: string }[];
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [metrics, setMetrics] = useState<DashMetrics | null>(null);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');
  const [forgotError, setForgotError] = useState('');
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoginError('');
    
    const {error} = await supabase.auth.signInWithPassword({
      email: loginForm.email,
      password: loginForm.password,
    }) 
    if (error) {
      console.error('Supabase login error:', error);
      setLoginError('Invalid credentials. Please try again.');
      return;
    }
    setLoggedIn(true);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatus('loading');
    setForgotError('');
    try {

      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/admin`,
      });
      if (error) throw error;
      setForgotStatus('sent');
    } catch (err: any) {
      setForgotError(err?.message || 'Failed to send reset email. Please try again.');
      setForgotStatus('error');
    }
  };

  const fetchMetrics = React.useCallback(async () => {
    const supabase = createClient();
    try {
      const [
        subscribersResult,
        inquiriesResult,
        applicationsResult,
        enrollmentsResult,
        blogsResult,
        caseStudiesResult,
        recentInquiriesResult,
        recentEnrollmentsResult,
        recentApplicationsResult,
      ] = await Promise.all([
        supabase.from('newsletter_subscribers').select('*', { count: 'exact', head: true }),
        supabase.from('contact_inquiries').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('job_applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('training_enrollments').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('blog_posts').select('*', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from('case_studies').select('*', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from('contact_inquiries').select('id, name, company, service, created_at').order('created_at', { ascending: false }).limit(4),
        supabase.from('training_enrollments').select('id, name, program, created_at').order('created_at', { ascending: false }).limit(3),
        supabase.from('job_applications').select('id, name, position, created_at').order('created_at', { ascending: false }).limit(3),
      ]);
      setMetrics({
        totalSubscribers: subscribersResult.count ?? 0,
        pendingInquiries: inquiriesResult.count ?? 0,
        pendingApplications: applicationsResult.count ?? 0,
        pendingEnrollments: enrollmentsResult.count ?? 0,
        publishedBlogs: blogsResult.count ?? 0,
        publishedCaseStudies: caseStudiesResult.count ?? 0,
        recentInquiries: (recentInquiriesResult.data ?? []) as DashMetrics['recentInquiries'],
        recentEnrollments: (recentEnrollmentsResult.data ?? []) as DashMetrics['recentEnrollments'],
        recentApplications: (recentApplicationsResult.data ?? []) as DashMetrics['recentApplications'],
      });
    } catch {
      // silently fail — metrics stay null
    }
  }, []);

  useEffect(() => {
    if (!loggedIn) return;
    setMetricsLoading(true);
    fetchMetrics().finally(() => setMetricsLoading(false));
  }, [loggedIn, fetchMetrics]);

  useEffect(() => {
    if (!loggedIn) return;
    const supabase = createClient();

    const channel = supabase
      .channel('admin-dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contact_inquiries' }, () => { fetchMetrics(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'job_applications' }, () => { fetchMetrics(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'training_enrollments' }, () => { fetchMetrics(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'newsletter_subscribers' }, () => { fetchMetrics(); })
      .subscribe((status) => {
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loggedIn, fetchMetrics]);

  if (!loggedIn) {
    if (showForgotPassword) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
          <div className="relative z-10 w-full max-w-md">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-primary/30 mx-auto mb-4 glow-cyan">
                <AppImage src="/assets/images/SNS_LOGO-03-1777070345592.jpg" alt="Smart Neural Solutions logo" width={64} height={64} className="w-full h-full object-cover" priority />
              </div>
              <h1 className="text-2xl font-extrabold text-foreground">Reset Password</h1>
              <p className="text-xs text-muted-foreground font-mono mt-1">Smart Neural Solutions LLP</p>
            </div>
            <div className="glass-dark rounded-2xl p-8 border border-border space-y-4">
              {forgotStatus === 'sent' ? (
                <div className="text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto">
                    <Icon name="EnvelopeIcon" className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm text-foreground font-mono">Password reset email sent!</p>
                  <p className="text-xs text-muted-foreground font-mono">Check your inbox at <span className="text-primary">{forgotEmail}</span> and follow the link to reset your password.</p>
                  <button
                    onClick={() => { setShowForgotPassword(false); setForgotStatus('idle'); setForgotEmail(''); }}
                    className="w-full py-3 bg-primary text-primary-foreground font-bold text-sm tracking-widest uppercase rounded-sm hover:bg-accent transition-colors"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <p className="text-xs text-muted-foreground font-mono">Enter your admin email address and we&apos;ll send you a link to reset your password.</p>
                  <div>
                    <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block mb-2">Email</label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors"
                      placeholder="admin@sneurals.com"
                    />
                  </div>
                  {forgotStatus === 'error' && <p className="text-xs text-red-400 font-mono">{forgotError}</p>}
                  <button
                    type="submit"
                    disabled={forgotStatus === 'loading'}
                    className="w-full py-3 bg-primary text-primary-foreground font-bold text-sm tracking-widest uppercase rounded-sm hover:bg-accent transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {forgotStatus === 'loading' ? 'Sending…' : 'Send Reset Link'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowForgotPassword(false); setForgotStatus('idle'); setForgotError(''); }}
                    className="w-full py-2 text-xs text-muted-foreground font-mono hover:text-foreground transition-colors"
                  >
                    ← Back to Sign In
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
        <div className="relative z-10 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-primary/30 mx-auto mb-4 glow-cyan">
              <AppImage src="/assets/images/SNS_LOGO-03-1777070345592.jpg" alt="Smart Neural Solutions logo" width={64} height={64} className="w-full h-full object-cover" priority />
            </div>
            <h1 className="text-2xl font-extrabold text-foreground">Admin Panel</h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">Smart Neural Solutions LLP</p>
          </div>
          <form onSubmit={handleLogin} className="glass-dark rounded-2xl p-8 border border-border space-y-4">
            <div>
              <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block mb-2">Email</label>
              <input type="email" required value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-4 py-3 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors"
                placeholder="admin@sneurals.com" />
            </div>
            <div>
              <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block mb-2">Password</label>
              <input type="password" required value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-4 py-3 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors"
                placeholder="••••••••" />
            </div>
            {loginError && <p className="text-xs text-red-400 font-mono">{loginError}</p>}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => { setShowForgotPassword(true); setForgotEmail(loginForm.email); }}
                className="text-xs text-primary font-mono hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <button type="submit" className="w-full py-3 bg-primary text-primary-foreground font-bold text-sm tracking-widest uppercase rounded-sm hover:bg-accent transition-colors">
              Sign In
            </button>
          </form>
          <p className="text-center text-xs text-muted-foreground font-mono mt-4">
            <Link href="/homepage" className="text-primary hover:underline">← Back to website</Link>
          </p>
        </div>
      </div>
    );
  }

  const statCards = metrics ? [
    {
      label: 'Total Subscribers',
      val: metrics.totalSubscribers.toString(),
      sub: 'Newsletter list',
      icon: 'MegaphoneIcon',
      color: '#00E5FF',
    },
    {
      label: 'Pending Inquiries',
      val: metrics.pendingInquiries.toString(),
      sub: 'Awaiting response',
      icon: 'EnvelopeIcon',
      color: '#00BFFF',
    },
    {
      label: 'Pending Applications',
      val: metrics.pendingApplications.toString(),
      sub: `+ ${metrics.pendingEnrollments} enrollments`,
      icon: 'ClipboardDocumentListIcon',
      color: '#4169E1',
    },
    {
      label: 'Published Content',
      val: (metrics.publishedBlogs + metrics.publishedCaseStudies).toString(),
      sub: `${metrics.publishedBlogs} posts · ${metrics.publishedCaseStudies} case studies`,
      icon: 'DocumentTextIcon',
      color: '#00BFFF',
    },
  ] : [];

  const allRecent = [
    ...(metrics?.recentInquiries ?? []).map((r) => ({
      id: r.id,
      label: r.name,
      sub: `${r.company ?? '—'} · ${r.service ?? '—'}`,
      time: r.created_at,
      type: 'Inquiry',
      tab: 'inquiries' as AdminTab,
    })),
    ...(metrics?.recentEnrollments ?? []).map((r) => ({
      id: r.id,
      label: r.name,
      sub: r.program ?? '—',
      time: r.created_at,
      type: 'Enrollment',
      tab: 'enrollments' as AdminTab,
    })),
    ...(metrics?.recentApplications ?? []).map((r) => ({
      id: r.id,
      label: r.name,
      sub: r.position ?? '—',
      time: r.created_at,
      type: 'Application',
      tab: 'jobs' as AdminTab,
    })),
  ]
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 6);

  const typeBadgeColor: Record<string, string> = {
    Inquiry: 'bg-cyan-500/10 text-cyan-400',
    Enrollment: 'bg-blue-500/10 text-blue-400',
    Application: 'bg-indigo-500/10 text-indigo-400',
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} flex-shrink-0 border-r border-border bg-card transition-all duration-300 flex flex-col`}>
        <div className="h-16 flex items-center px-4 border-b border-border gap-3">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-primary/30 flex-shrink-0">
            <AppImage src="/assets/images/SNS_LOGO-03-1777070345592.jpg" alt="SNS Logo" width={32} height={32} className="w-full h-full object-cover" />
          </div>
          {sidebarOpen && <span className="font-bold text-foreground text-sm truncate">SNS Admin</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="ml-auto text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
            <Icon name={sidebarOpen ? 'ChevronLeftIcon' : 'ChevronRightIcon'} size={16} />
          </button>
        </div>
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === item.id ? 'bg-primary/10 text-primary border border-primary/30' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
            >
              <Icon name={item.icon as 'HomeIcon'} size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="flex-1 text-left truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-border">
          <button
            onClick={() => setLoggedIn(false)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-red-400 transition-colors"
          >
            <Icon name="ArrowRightOnRectangleIcon" size={18} className="flex-shrink-0" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card flex-shrink-0">
          <h1 className="font-bold text-foreground capitalize">{activeTab === 'dashboard' ? 'Dashboard Overview' : navItems.find(n => n.id === activeTab)?.label}</h1>
          <div className="flex items-center gap-3">
            {activeTab === 'dashboard' && (
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${realtimeConnected ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground'}`} />
                <span className="text-[10px] font-mono text-muted-foreground">{realtimeConnected ? 'Live' : 'Connecting…'}</span>
              </div>
            )}
            <span className="text-xs font-mono text-muted-foreground">admin@sneurals.com</span>
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <Icon name="UserIcon" size={16} className="text-primary" />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Metric Cards */}
              {metricsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="glass-dark rounded-xl p-5 border border-border animate-pulse">
                      <div className="h-3 bg-muted rounded w-2/3 mb-4" />
                      <div className="h-8 bg-muted rounded w-1/3 mb-2" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {statCards.map((s) => (
                    <div key={s.label} className="glass-dark rounded-xl p-5 border border-border">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{s.label}</span>
                        <Icon name={s.icon as 'EnvelopeIcon'} size={18} style={{ color: s.color }} />
                      </div>
                      <div className="text-3xl font-extrabold text-gradient-cyan mb-1">{s.val}</div>
                      <p className="text-xs text-muted-foreground font-mono">{s.sub}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recent Submissions */}
                <div className="glass-dark rounded-xl p-6 border border-border">
                  <h3 className="font-bold text-foreground mb-4 text-sm">Recent Submissions</h3>
                  {metricsLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse flex justify-between py-2 border-b border-border last:border-0">
                          <div className="space-y-1.5">
                            <div className="h-3 bg-muted rounded w-32" />
                            <div className="h-2.5 bg-muted rounded w-24" />
                          </div>
                          <div className="h-3 bg-muted rounded w-14" />
                        </div>
                      ))}
                    </div>
                  ) : allRecent.length === 0 ? (
                    <p className="text-xs text-muted-foreground font-mono">No submissions yet.</p>
                  ) : (
                    <div className="space-y-0">
                      {allRecent.map((item) => (
                        <div key={`${item.type}-${item.id}`} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
                          <div className="flex-1 min-w-0 mr-3">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="text-sm font-medium text-foreground truncate">{item.label}</p>
                              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full flex-shrink-0 ${typeBadgeColor[item.type] ?? ''}`}>{item.type}</span>
                            </div>
                            <p className="text-xs text-muted-foreground font-mono truncate">{item.sub}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-xs text-muted-foreground font-mono">{timeAgo(item.time)}</span>
                            <button onClick={() => setActiveTab(item.tab)} className="text-primary hover:text-accent transition-colors">
                              <Icon name="ArrowRightIcon" size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="glass-dark rounded-xl p-6 border border-border">
                  <h3 className="font-bold text-foreground mb-4 text-sm">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'New Blog Post', icon: 'PencilSquareIcon', tab: 'blog' as AdminTab },
                      { label: 'Post a Job', icon: 'PlusCircleIcon', tab: 'jobs' as AdminTab },
                      { label: 'Add Case Study', icon: 'FolderPlusIcon', tab: 'cases' as AdminTab },
                      { label: 'View Inquiries', icon: 'EnvelopeOpenIcon', tab: 'inquiries' as AdminTab },
                      { label: 'Enrollments', icon: 'AcademicCapIcon', tab: 'enrollments' as AdminTab },
                      { label: 'Newsletter', icon: 'MegaphoneIcon', tab: 'newsletter' as AdminTab },
                    ].map((a) => (
                      <button key={a.label} onClick={() => setActiveTab(a.tab)}
                        className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border hover:border-primary/40 hover:bg-primary/5 transition-all group text-center">
                        <Icon name={a.icon as 'PencilSquareIcon'} size={20} className="text-primary group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-mono text-muted-foreground group-hover:text-foreground transition-colors">{a.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pending summary row */}
              {metrics && (metrics.pendingInquiries > 0 || metrics.pendingApplications > 0 || metrics.pendingEnrollments > 0) && (
                <div className="glass-dark rounded-xl p-5 border border-amber-500/20 bg-amber-500/5">
                  <div className="flex items-center gap-2 mb-3">
                    <Icon name="ExclamationTriangleIcon" size={16} className="text-amber-400" />
                    <h3 className="text-sm font-bold text-amber-400">Pending Action Required</h3>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    {metrics.pendingInquiries > 0 && (
                      <button onClick={() => setActiveTab('inquiries')} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-[10px] font-bold">{metrics.pendingInquiries}</span>
                        pending inquiries
                      </button>
                    )}
                    {metrics.pendingApplications > 0 && (
                      <button onClick={() => setActiveTab('jobs')} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
                        <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-[10px] font-bold">{metrics.pendingApplications}</span>
                        job applications
                      </button>
                    )}
                    {metrics.pendingEnrollments > 0 && (
                      <button onClick={() => setActiveTab('enrollments')} className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors">
                        <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-[10px] font-bold">{metrics.pendingEnrollments}</span>
                        training enrollments
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'blog' && <AdminBlogManager />}
          {activeTab === 'jobs' && <AdminJobsManager />}
          {activeTab === 'cases' && <AdminCaseStudiesManager />}
          {activeTab === 'team' && <AdminTeamManager />}
          {activeTab === 'inquiries' && <AdminInquiries />}
          {activeTab === 'newsletter' && <AdminNewsletterManager />}
          {activeTab === 'enrollments' && <AdminEnrollmentsManager />}
          {activeTab === 'comments' && <AdminCommentsManager />}
        </main>
      </div>
    </div>
  );
}