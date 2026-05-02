import React from 'react';
import AppImage from '@/components/ui/AppImage';
import Icon from '@/components/ui/AppIcon';

const values = [
{ icon: 'BeakerIcon', title: 'Depth Over Breadth', desc: 'We go deep on verification. No generalists — everyone here is a specialist who cares obsessively about their domain.' },
{ icon: 'GlobeAltIcon', title: 'Purpose-Driven Work', desc: 'Our AIR2HOME mission means the technology we verify ultimately helps empower rural India. Work that matters.' },
{ icon: 'AcademicCapIcon', title: 'Continuous Learning', desc: 'The semiconductor world moves fast. We invest in your growth — conferences, courses, research time built into your schedule.' },
{ icon: 'UserGroupIcon', title: 'Small Team, Big Impact', desc: 'You\'re not a number here. Every engineer\'s work directly affects client outcomes. Ownership and accountability matter.' }];


export default function CultureSection() {
  return (
    <section className="py-20 bg-background border-t border-border">
      <div className="container max-w-7xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="lg:w-1/2 space-y-6">
            <span className="text-xs font-mono uppercase tracking-widest text-primary block">Our Culture</span>
            <h2 className="text-4xl font-extrabold tracking-tighter text-foreground">
              Small Team.<br /><span className="text-gradient-cyan">Serious Work.</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              We&apos;re a focused team of verification engineers in Kochi. We don&apos;t have ping-pong tables or unlimited snacks —
              we have interesting problems, smart colleagues, and work that directly impacts the chips powering the next generation of AI and automotive systems.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {values.map((v) =>
              <div key={v.title} className="glass-dark rounded-xl p-4 border border-border hover:border-primary/30 transition-all duration-300 group">
                  <Icon name={v.icon as 'BeakerIcon'} size={20} className="text-primary mb-2 group-hover:scale-110 transition-transform" />
                  <h3 className="font-bold text-foreground text-sm mb-1">{v.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{v.desc}</p>
                </div>
              )}
            </div>
          </div>
          <div className="lg:w-1/2">
            <div className="relative rounded-2xl overflow-hidden border border-border h-80">
              <AppImage
                src="https://img.rocket.new/generatedImages/rocket_gen_img_14061db06-1768596198063.png"
                alt="Small engineering team collaborating around computer screens displaying circuit diagrams and verification waveforms in a dark office environment"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw" />

              <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(10,22,40,0.7) 0%, rgba(10,22,40,0.3) 100%)' }} />
              <div className="absolute bottom-6 left-6 glass-dark rounded-lg px-4 py-3 border border-primary/30">
                <span className="text-xs font-mono text-primary block">Kochi, Kerala</span>
                <span className="text-sm font-bold text-foreground">Our Home Base</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>);

}