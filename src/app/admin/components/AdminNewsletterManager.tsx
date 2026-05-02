'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Icon from '@/components/ui/AppIcon';
import { supabase } from '@/lib/supabase/client';

type Subscriber = {
  id: string;
  email: string;
  source: string;
  is_active: boolean;
  subscribed_at: string;
};

export default function AdminNewsletterManager() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all');
  const [compose, setCompose] = useState(false);
  const [draft, setDraft] = useState({ subject: '', body: '' });
  const [sent, setSent] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchSubscribers = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('subscribed_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setSubscribers(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchSubscribers();
  }, [fetchSubscribers]);

  const filtered = subscribers.filter(s =>
    s.email.toLowerCase().includes(search.toLowerCase()) &&
    (filterActive === 'all' || (filterActive === 'active' ? s.is_active : !s.is_active))
  );

  const activeCount = subscribers.filter(s => s.is_active).length;

  const handleToggleActive = async (subscriber: Subscriber) => {
    setTogglingId(subscriber.id);
    const { error: updateError } = await supabase
      .from('newsletter_subscribers')
      .update({ is_active: !subscriber.is_active })
      .eq('id', subscriber.id);

    if (!updateError) {
      setSubscribers(prev =>
        prev.map(s => s.id === subscriber.id ? { ...s, is_active: !s.is_active } : s)
      );
    }
    setTogglingId(null);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock send — connect to email service here
    setSent(true);
    setTimeout(() => { setSent(false); setCompose(false); setDraft({ subject: '', body: '' }); }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Subscribers', val: subscribers.length, icon: 'UsersIcon', color: '#00BFFF' },
          { label: 'Active', val: activeCount, icon: 'CheckCircleIcon', color: '#22c55e' },
          { label: 'Unsubscribed', val: subscribers.length - activeCount, icon: 'XCircleIcon', color: '#ef4444' },
        ].map(s => (
          <div key={s.label} className="glass-dark rounded-xl p-5 border border-border text-center">
            <Icon name={s.icon as 'UsersIcon'} size={22} style={{ color: s.color }} className="mx-auto mb-2" />
            <div className="text-3xl font-extrabold text-gradient-cyan">{loading ? '—' : s.val}</div>
            <p className="text-xs text-muted-foreground font-mono">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
        <div className="flex gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Icon name="MagnifyingGlassIcon" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search subscribers..."
              className="w-full pl-9 pr-4 py-2.5 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors" />
          </div>
          <div className="flex gap-1">
            {(['all', 'active', 'inactive'] as const).map(f => (
              <button key={f} onClick={() => setFilterActive(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono capitalize transition-all ${filterActive === f ? 'bg-primary text-primary-foreground' : 'border border-border text-muted-foreground hover:text-foreground'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => setCompose(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-bold text-xs tracking-widest uppercase rounded-sm hover:bg-accent transition-colors flex-shrink-0">
          <Icon name="PaperAirplaneIcon" size={14} /> Send Newsletter
        </button>
      </div>

      {compose && (
        <div className="glass-dark rounded-xl p-6 border border-primary/30 space-y-4">
          <h3 className="font-bold text-foreground">Compose Newsletter</h3>
          {sent ? (
            <div className="flex items-center gap-3 text-primary">
              <Icon name="CheckCircleIcon" size={20} variant="solid" />
              <span className="font-semibold text-sm">Newsletter sent to {activeCount} subscribers!</span>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block mb-1.5">Subject *</label>
                <input type="text" required value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors"
                  placeholder="SNS Technical Update: April 2026" />
              </div>
              <div>
                <label className="text-xs font-mono uppercase tracking-wider text-muted-foreground block mb-1.5">Body *</label>
                <textarea rows={6} required value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-sm border border-border bg-input text-foreground text-sm focus:outline-none focus:border-primary font-mono transition-colors resize-none"
                  placeholder="Write your newsletter content..." />
              </div>
              <div className="flex gap-3">
                <button type="submit" className="px-6 py-2.5 bg-primary text-primary-foreground font-bold text-xs tracking-widest uppercase rounded-sm hover:bg-accent transition-colors flex items-center gap-2">
                  <Icon name="PaperAirplaneIcon" size={12} /> Send to {activeCount} Subscribers
                </button>
                <button type="button" onClick={() => setCompose(false)} className="px-6 py-2.5 border border-border text-muted-foreground font-bold text-xs tracking-widest uppercase rounded-sm hover:text-foreground transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && (
        <div className="glass-dark rounded-xl p-4 border border-red-500/30 text-red-400 text-sm font-mono flex items-center gap-2">
          <Icon name="ExclamationCircleIcon" size={16} />
          {error}
        </div>
      )}

      <div className="glass-dark rounded-xl border border-border overflow-hidden">
        <div className="grid grid-cols-3 md:grid-cols-5 gap-4 px-5 py-3 border-b border-border text-xs font-mono uppercase tracking-wider text-muted-foreground">
          <span className="col-span-2">Email</span>
          <span className="hidden md:block">Source</span>
          <span className="hidden md:block">Subscribed</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-border">
          {loading ? (
            <div className="px-5 py-8 text-center text-muted-foreground font-mono text-sm flex items-center justify-center gap-2">
              <Icon name="ArrowPathIcon" size={16} className="animate-spin" /> Loading subscribers…
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-5 py-8 text-center text-muted-foreground font-mono text-sm">No subscribers found.</div>
          ) : (
            filtered.map((s) => (
              <div key={s.id} className="grid grid-cols-3 md:grid-cols-5 gap-4 px-5 py-3 items-center hover:bg-primary/5 transition-colors">
                <span className="col-span-2 text-sm font-mono text-foreground/80 truncate">{s.email}</span>
                <span className="hidden md:block text-xs text-muted-foreground font-mono">{s.source}</span>
                <span className="hidden md:block text-xs text-muted-foreground font-mono">
                  {new Date(s.subscribed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-mono border ${s.is_active ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-muted text-muted-foreground border-border'}`}>
                    {s.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => handleToggleActive(s)}
                    disabled={togglingId === s.id}
                    className="text-muted-foreground hover:text-primary transition-colors ml-auto disabled:opacity-50"
                    title={s.is_active ? 'Deactivate' : 'Activate'}
                  >
                    <Icon name={s.is_active ? 'EyeSlashIcon' : 'EyeIcon'} size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}