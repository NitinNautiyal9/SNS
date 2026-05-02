'use client';
import React, { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

const steps = [
  {
    num: '01',
    title: 'Requirements Analysis',
    desc: 'We begin with a deep-dive into your design spec, architecture documents, and verification goals. Understanding your DUT\'s corner cases is step zero.',
    detail: 'Deliverable: Verification Plan (VP), Coverage model definition, Testbench architecture proposal.',
    icon: 'DocumentMagnifyingGlassIcon',
    color: '#00BFFF',
    tag: 'Discovery',
  },
  {
    num: '02',
    title: 'Testbench Development',
    desc: 'SystemVerilog/UVM testbench construction with reusable agents, scoreboards, and reference models. Built to scale, not just to pass.',
    detail: 'Deliverable: Fully functional UVM testbench, Assertion library, Constrained-random test suite.',
    icon: 'CodeBracketIcon',
    color: '#4169E1',
    tag: 'Build',
  },
  {
    num: '03',
    title: 'Coverage Closure',
    desc: 'Systematic closure of functional, code, and assertion coverage. We don\'t stop at 90% — we drive to 100% of the defined coverage model.',
    detail: 'Deliverable: Coverage reports, Regression suite, Waiver documentation.',
    icon: 'ChartBarIcon',
    color: '#00E5FF',
    tag: 'Verify',
  },
  {
    num: '04',
    title: 'Sign-off & Handover',
    desc: 'Post-silicon validation planning, emulation/FPGA prototyping support, and complete documentation handover for your team.',
    detail: 'Deliverable: Verification closure report, Post-silicon plan, Full testbench source with documentation.',
    icon: 'CheckBadgeIcon',
    color: '#00BFFF',
    tag: 'Deliver',
  },
];

export default function ProcessSection() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers = stepRefs.current.map((el, i) => {
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveStep(i); },
        { rootMargin: '-40% 0px -40% 0px' }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  return (
    <section className="bg-card border-y border-border relative" id="process">
      <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none" />

      <div className="container max-w-7xl  h-full mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row">

          {/* Sticky left */}
          <div className="lg:w-1/2 lg:sticky  lg:top-0 flex flex-col justify-center py-16 lg:py-0 lg:pr-16 border-r-0 lg:border-r  border-border">
            <span className="text-xs font-mono uppercase tracking-widest text-primary mb-4 block">Our Process</span>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-shimmer mb-12">
              How The<br /><span className="text-muted-foreground">Work Gets Done</span>
            </h2>

            {/* Step nav */}
            <div className="hidden lg:block border-l border-border/40 pl-6 space-y-5 relative">
              <div className="absolute top-0 left-[-1px] w-[2px] h-3 bg-primary animate-pulse" style={{ boxShadow: '0 0 8px #00BFFF' }} />
              {steps.map((s, i) => (
                <button
                  key={s.num}
                  onClick={() => stepRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  className={`block text-left transition-all duration-500 w-full ${activeStep === i ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono" style={{ color: activeStep === i ? s.color : '#7A9CC0' }}>{s.num}</span>
                    <span className={`text-sm font-semibold uppercase tracking-wider ${activeStep === i ? 'text-foreground' : 'text-muted-foreground'}`}>{s.title}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono" style={{ background: activeStep === i ? `${s.color}20` : 'transparent', color: activeStep === i ? s.color : 'transparent', border: `1px solid ${activeStep === i ? s.color + '40' : 'transparent'}` }}>{s.tag}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Visual panel */}
            <div className="w-full aspect-video glass-dark border border-border rounded-xl mt-8 relative overflow-hidden hidden lg:flex items-center justify-center">
              <div className="absolute inset-0 pointer-events-none transition-all duration-700" style={{ background: `radial-gradient(circle at center, ${steps[activeStep].color}15 0%, transparent 70%)` }} />
              <div className="text-center relative z-10">
                <div className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4 border" style={{ background: `${steps[activeStep].color}15`, borderColor: `${steps[activeStep].color}40` }}>
                  <Icon name={steps[activeStep].icon as 'DocumentMagnifyingGlassIcon'} size={32} style={{ color: steps[activeStep].color }} />
                </div>
                <span className="text-xs font-mono uppercase tracking-widest" style={{ color: steps[activeStep].color }}>{steps[activeStep].tag}</span>
                <p className="text-sm text-muted-foreground mt-2 max-w-xs mx-auto font-mono leading-relaxed px-4">{steps[activeStep].detail}</p>
              </div>
            </div>
          </div>

          {/* Scrolling right */}
          <div className="lg:w-1/2">
            <div className="h-[10vh] hidden lg:block" />
            {steps.map((s, i) => (
              <div
                key={s.num}
                ref={(el) => { stepRefs.current[i] = el; }}
                className={`min-h-[65vh]  min-[300px]:min-h-[60vh] flex flex-col justify-center px-0 lg:px-16 py-12 ${i === steps.length - 1 ? '' : 'border-b border-border'} relative`}
                data-step={i}
              >
                <span className="text-6xl font-black opacity-5 absolute lg:left-4 top-2 min-[320px]:top-6 lg:top-4 select-none font-mono" style={{ color: s.color }}>{s.num}</span>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-mono uppercase tracking-widest" style={{ color: s.color }}>{s.num} / {s.tag}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono border" style={{ color: s.color, borderColor: `${s.color}40`, background: `${s.color}10` }}>{s.tag}</span>
                  </div>
                  <h3 className="text-3xl font-bold text-foreground mb-4 tracking-tight">{s.title}</h3>
                  <p className="text-muted-foreground leading-relaxed mb-6 text-base">{s.desc}</p>
                  <div className="glass-dark rounded-lg p-4 border-l-2" style={{ borderColor: s.color }}>
                    <span className="text-xs font-mono uppercase tracking-wider mb-1 block" style={{ color: s.color }}>Deliverable</span>
                    <p className="text-sm text-muted-foreground font-mono leading-relaxed">{s.detail}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}