'use client';
import React, { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

const stats = [
  { val: 10, suffix: '+', label: 'Verification Projects Delivered', icon: 'CheckBadgeIcon' },
  { val: 3, suffix: '', label: 'Specialized Service Verticals', icon: 'CubeTransparentIcon' },
  { val: 100, suffix: '%', label: 'Coverage Closure Achieved', icon: 'ChartBarIcon' },
  { val: 15, suffix: '+', label: 'Engineers Placed Globally', icon: 'UserGroupIcon' },
];

const reasons = [
  {
    title: 'Domain-Specific Expertise',
    desc: 'We focus exclusively on verification — not a side service, but our entire identity. Deep expertise in UVM, SystemVerilog, and RISC-V compliance.',
    icon: 'CpuChipIcon',
  },
  {
    title: 'ISO 26262 Ready',
    desc: 'Automotive SoC verification with full functional safety compliance per ISO 26262:2018 (2nd edition). We understand ASIL decomposition, ASIL-B through ASIL-D requirements, and build testbenches that satisfy them.',
    icon: 'ShieldCheckIcon',
  },
  {
    title: 'India\'s RISC-V Pioneer',
    desc: 'Engaged with India\'s growing RISC-V ecosystem including IIT Madras\'s SHAKTI processor project (India\'s first indigenous RISC-V processor) and government-backed initiatives under the India Semiconductor Mission (ISM).',
    icon: 'CommandLineIcon',
  },
  {
    title: 'Training & Placement',
    desc: 'We train the next generation of verification engineers with hands-on UVM and RISC-V projects, and place them in leading semiconductor companies globally.',
    icon: 'AcademicCapIcon',
  },
];

function CountUp({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let start = 0;
          const duration = 1500;
          const step = (target / duration) * 16;
          const timer = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(timer); }
            else setCount(Math.floor(start));
          }, 16);
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return <span ref={ref}>{count}{suffix}</span>;
}

export default function WhySNSSection() {
  return (
    <section className="py-16 sm:py-20 relative" style={{ background: 'linear-gradient(180deg, #0A1628 0%, #0D1F3C 50%, #0A1628 100%)' }}>
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" aria-hidden="true" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-12 sm:mb-16">
          <span className="text-xs font-mono uppercase tracking-widest text-primary mb-3 block">Why Choose SNS</span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tighter text-foreground">
            Built for <span className="text-gradient-cyan">Silicon Precision</span>
          </h2>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-12 sm:mb-16">
          {stats.map((s) => (
            <div key={s.label} className="glass-dark rounded-xl p-4 sm:p-6 text-center border border-border hover:border-primary/40 transition-all duration-300 group">
              <Icon name={s.icon as 'CheckBadgeIcon'} size={24} className="text-primary mx-auto mb-2 sm:mb-3 group-hover:scale-110 transition-transform" />
              <div className="text-3xl sm:text-4xl font-extrabold text-gradient-cyan mb-1">
                <CountUp target={s.val} suffix={s.suffix} />
              </div>
              <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Reasons grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {reasons.map((r) => (
            <div key={r.title} className="glass-dark rounded-xl p-5 sm:p-8 border border-border hover:border-primary/30 transition-all duration-300 group flex gap-4 sm:gap-5">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 border border-primary/30" style={{ background: 'rgba(0,191,255,0.08)' }}>
                <Icon name={r.icon as 'CpuChipIcon'} size={20} className="text-primary group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-foreground mb-2">{r.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}