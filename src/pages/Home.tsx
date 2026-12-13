import { PaperSheet } from '@/components/ui/PaperSheet';
import { MetalDataPlate } from '@/components/ui/MetalDataPlate';
import { PhysicalButton } from '@/components/ui/PhysicalButton';
import { SystemsRibbonSvg } from '@/components/ui/SystemsRibbonSvg';
import portraitImg from '@/assets/portrait.svg';
import { TornPhotoWindow } from '@/components/ui/TornPhotoWindow';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';
import { useSEO } from '@/hooks/use-seo';
import { ResumeAction } from '@/components/ui/ResumeAction';
import { SkillGraph } from '@/components/ui/SkillGraph';
import { EMAIL, LOCATION_STATUS } from '@/config/contact';
import { projects } from '@/config/projects';
import { imageAttributes } from '@/types/images';

const featuredProjects = projects.filter((p) => p.featured);
const selectedProjects = ['moon-ranger', 'flight-simulator', 'halcon', 'rethink-the-rink', 'first-global-uae']
  .flatMap((slug) => projects.filter((project) => project.slug === slug));

const metrics = [
  { value: '1.55', label: 'Drawbar-pull ratio on BP-1 lunar simulant' },
  { value: '296', label: 'Offline tests for EMIT robot and welder controls' },
  { value: '5 s', label: 'SPIRIT team race-time improvement' },
  { value: '$1,000', label: 'AppLovin prize at TartanHacks' },
];

export default function Home() {
  useSEO('Vian Garg | ECE + Robotics', 'Portfolio of Vian Garg, an ECE student with a Robotics minor working across robotics, automation, controls, autonomous systems, and embedded perception.');

  return (
    <div className="flex flex-col gap-16 md:gap-24 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
      
      {/* Hero Section */}
      <section className="flex flex-col lg:flex-row gap-6 md:gap-8 relative justify-between">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#8D8A821A_1px,transparent_1px),linear-gradient(to_bottom,#8D8A821A_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_at_left_top,black_20%,transparent_70%)]" />
        
        <div className="flex flex-col gap-6 md:gap-8 lg:w-2/3">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-end justify-between lg:justify-start lg:gap-8">
            <MetalDataPlate title="ID" className="w-fit" screwPositions="sides">
              VIAN_GARG
            </MetalDataPlate>
            <div className="font-mono text-xs text-muted-foreground flex gap-4">
              <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-[#B87D2A]/80 shadow-[0_0_4px_rgba(184,125,42,0.4)]" /> ONLINE</span>
            </div>
          </div>
          
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-foreground leading-[1.05] tracking-tight max-w-4xl pt-4">
            Vian Garg <br className="hidden sm:block" />
            <span className="text-muted-foreground italic text-4xl md:text-6xl lg:text-7xl block mt-2">ECE + Robotics</span>
          </h1>
          
          <div className="max-w-2xl font-sans text-lg text-secondary-foreground leading-relaxed mt-4 space-y-3">
            <p className="font-serif text-2xl text-foreground sm:text-3xl">I build autonomous machines from mechanism to motion.</p>
            <p>I'm an Electrical and Computer Engineering student at Carnegie Mellon University who works across mechanical design, embedded control, perception, and physical testing. My projects range from lunar-rover mobility and industrial robotic welding to composite race vehicles and physics-based simulation.</p>
          </div>
          
          <div className="flex flex-wrap gap-4 mt-4">
            <Link href="/projects" className="outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-[2px]">
              <PhysicalButton asDiv variant="rust" size="lg">View Projects</PhysicalButton>
            </Link>
            <ResumeAction mode="view">
              {(onClick) => (
                <PhysicalButton onClick={onClick} variant="graphite" size="lg" className="gap-2">
                  Download Resume <ArrowUpRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                </PhysicalButton>
              )}
            </ResumeAction>
            <a href={`mailto:${EMAIL}`} className="outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-[2px]">
               <PhysicalButton asDiv variant="metal" size="lg">Contact Me</PhysicalButton>
            </a>
          </div>
        </div>

        <div className="hidden lg:block lg:w-1/3 relative flex justify-end items-center">
           <div className="w-full max-w-[380px] aspect-[4/5] pointer-events-none mt-8">
              <TornPhotoWindow
                src={portraitImg}
                alt="Technical portrait illustration of Vian Garg"
                className="w-full h-full"
                imgClassName="object-[50%_38%]"
                variant={1}
                rotate={-3}
              />
           </div>
        </div>
      </section>

      <dl aria-label="Project results" className="grid grid-cols-2 gap-4 border-y border-border py-5 sm:grid-cols-4 sm:gap-6">
        {metrics.map(({ value, label }) => (
          <div key={label} className="flex flex-col gap-1 border-l-2 border-primary/30 pl-3">
            <dt className="text-xs leading-snug text-muted-foreground sm:text-sm">{label}</dt>
            <dd className="order-first font-serif text-2xl text-foreground sm:text-3xl">{value}</dd>
          </div>
        ))}
      </dl>

      {/* About Snapshot */}
      <section className="flex flex-col gap-6 items-start">
        <h2 className="font-mono text-sm uppercase tracking-widest text-primary flex items-center gap-2 w-full">
          01_PROFILE_SNAPSHOT
          <div className="w-full h-px bg-primary/30 flex-1" />
        </h2>
        <PaperSheet className="p-6 md:p-8 max-w-3xl" variant="default">
          <div className="font-mono text-xs text-muted-foreground mb-4">{LOCATION_STATUS}</div>
          <p className="font-sans text-lg text-foreground leading-relaxed">
            I'm looking for internship opportunities in robotics, embedded systems, controls, and hardware-software integration.
          </p>
          <div className="mt-6">
            <Link href="/about" className="outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[2px] inline-block">
              <PhysicalButton asDiv variant="graphite" size="sm" className="gap-2">Read more <ArrowRight className="w-4 h-4" strokeWidth={2} aria-hidden="true" /></PhysicalButton>
            </Link>
          </div>
        </PaperSheet>
      </section>

      {/* Featured Projects */}
      <section className="flex flex-col gap-8">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-baseline border-b border-border pb-4">
          <h2 className="font-mono text-sm uppercase tracking-widest text-primary flex items-center gap-2">
            02_FEATURED_PROJECTS
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {featuredProjects.map((prj, i) => (
            <Link key={prj.id} href={prj.href} className="outline-none group focus-visible:ring-2 focus-visible:ring-primary rounded-[2px] block">
              <PaperSheet isInteractive className="p-6 md:p-8 flex flex-col gap-6 md:gap-8 group-hover:border-primary/40 transition-colors h-full" variant={i % 2 === 0 ? "clipped" : "default"}>

                <div className="relative w-full aspect-[16/10] md:aspect-[2/1] border border-border/50 bg-[#E8E6D9] items-center justify-center p-3 shadow-[inset_0_1px_4px_rgba(0,0,0,0.05)] overflow-hidden">
                  <div className="w-full h-full transition-opacity duration-500 motion-reduce:transition-none group-hover:opacity-0">
                    <SystemsRibbonSvg activeState={prj.id} />
                  </div>
                  {prj.photo && <img
                    {...imageAttributes(prj.photo)}
                    alt={prj.imageAlt ?? `Photo reference for ${prj.title}`}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 motion-reduce:transition-none group-hover:opacity-100"
                  />}
                </div>

                <div className="flex flex-col gap-4 justify-center">
                  <h3 className="font-serif text-2xl text-foreground group-hover:text-primary transition-colors">{prj.title}</h3>

                  <div className="flex flex-wrap gap-2">
                    {prj.stack.map(tech => (
                      <span key={tech} className="font-mono text-[10px] bg-secondary/50 text-secondary-foreground px-2 py-1 border border-border/50 uppercase tracking-wider">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </PaperSheet>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="selected-work" className="flex flex-col gap-6">
        <h2 id="selected-work" className="font-mono text-sm uppercase tracking-widest text-primary border-b border-border pb-4">
          Selected work
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {selectedProjects.map((project) => (
            <Link key={project.id} href={project.href} className="group block rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <PaperSheet isInteractive className="flex h-full flex-col gap-2 p-5 group-hover:border-primary/40 transition-colors" variant="default">
                <h3 className="font-serif text-xl text-foreground transition-colors group-hover:text-primary">{project.title}</h3>
                <p className="text-sm leading-relaxed text-secondary-foreground">{project.result}</p>
              </PaperSheet>
            </Link>
          ))}
        </div>
      </section>

      {/* Skills */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="col-span-1 md:col-span-4 flex flex-col gap-4">
          <h2 className="font-mono text-sm uppercase tracking-widest text-primary flex items-center gap-2">
            03_SKILL_GRAPH
            <div className="w-full h-px bg-primary/30 flex-1 hidden md:block" />
          </h2>
          <p className="font-sans text-sm text-muted-foreground">
            Select a skill to see where I put it to work. Open a project for the full case study.
          </p>
        </div>
        
        <div className="col-span-1 md:col-span-8">
          <PaperSheet className="p-6 md:p-8 flex flex-col gap-8" variant="clipped">
            <SkillGraph />
          </PaperSheet>
        </div>
      </section>

    </div>
  );
}
