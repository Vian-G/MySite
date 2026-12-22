import { useState } from 'react';
import { Link } from 'wouter';
import { projects } from '@/config/projects';
import { cn } from '@/lib/utils';

const projectLabels = {
  'moon-miners': 'Moon Miners',
  'emit-lab': 'EMIT Lab',
  'spirit-buggy': 'SPIRIT Buggy',
  'moon-ranger': 'MoonRanger',
  'flight-simulator': 'Flight Simulator',
} as const;

type ProjectSlug = keyof typeof projectLabels;
type Skill = { label: string; evidence: Partial<Record<ProjectSlug, string>> };

const projectNodes = projects.flatMap(({ slug, href }) => {
  if (!Object.hasOwn(projectLabels, slug)) return [];
  const projectSlug = slug as ProjectSlug;
  return [{ slug: projectSlug, label: projectLabels[projectSlug], href }];
});

const skills: Skill[] = [
  {
    label: 'Field testing',
    evidence: { 'moon-miners': 'Aligned Leica ground travel, motor encoder, and drawbar force measurements across 13 rover trials.' },
  },
  {
    label: 'Test automation',
    evidence: { 'emit-lab': 'Validated command readback, stop, and fault handling with 296 offline tests for robot and welder control tooling.' },
  },
  {
    label: 'Embedded controls',
    evidence: {
      'moon-miners': 'Built ESP32 teleoperation with explicit arming, deadman controls, and disconnect handling.',
      'spirit-buggy': 'Built a Python thermal controller with four thermocouple inputs and latched fault shutdown.',
    },
  },
  {
    label: 'Mechanical CAD',
    evidence: {
      'moon-miners': 'Developed and tested rover track designs on lunar regolith simulant.',
      'moon-ranger': 'Redesigned the stereo camera shroud for MoonRanger.',
    },
  },
  {
    label: 'Simulation & analysis',
    evidence: { 'flight-simulator': 'Built a six degree of freedom flight model and connected it to a 3D Ursina interface.' },
  },
];

const connections = skills.flatMap((skill, skillIndex) =>
  projectNodes.flatMap((project, projectIndex) => {
    if (!skill.evidence[project.slug]) return [];
    const start = (skillIndex + 0.5) * 100 / skills.length;
    const end = (projectIndex + 0.5) * 100 / projectNodes.length;
    return [{ key: `${skill.label}-${project.slug}`, skillIndex, path: `M 0 ${start} C 50 ${start}, 50 ${end}, 100 ${end}` }];
  }),
);

const nodeStyle = 'flex min-h-11 w-full items-center rounded-sm border px-2 py-2 text-left text-xs leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:px-3 sm:text-sm';
const selectedStyle = 'border-primary bg-primary/10 font-semibold text-foreground';
const idleStyle = 'border-border bg-card text-foreground hover:border-primary/60';

export function SkillGraph() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSkill = skills[activeIndex];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-[minmax(0,1fr)_clamp(1.25rem,8vw,4rem)_minmax(0,1fr)] gap-y-2">
        <span className="font-mono text-xs text-muted-foreground">Skills</span>
        <span className="col-start-3 font-mono text-xs text-muted-foreground">Projects</span>

        <div role="group" aria-label="Skills" className="grid auto-rows-fr">
          {skills.map((skill, index) => (
            <div key={skill.label} className="flex items-center py-1">
              <button
                type="button"
                aria-pressed={index === activeIndex}
                className={cn(nodeStyle, index === activeIndex ? selectedStyle : idleStyle)}
                onClick={() => setActiveIndex(index)}
              >
                {skill.label}
              </button>
            </div>
          ))}
        </div>

        <div aria-hidden="true" className="relative">
          <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {connections.map(({ key, path }) => (
              <path
                key={key}
                d={path}
                vectorEffect="non-scaling-stroke"
                className="fill-none stroke-border"
              />
            ))}
          </svg>
          <svg key={activeIndex} className="skill-links absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            {connections.filter(({ skillIndex }) => skillIndex === activeIndex).map(({ key, path }) => (
              <path key={key} d={path} vectorEffect="non-scaling-stroke" className="fill-none stroke-primary stroke-2" />
            ))}
          </svg>
        </div>

        <div role="group" aria-label="Case studies" className="grid auto-rows-fr">
          {projectNodes.map((project) => (
            <div key={project.slug} className="flex items-center py-1">
              <Link href={project.href} className={cn(nodeStyle, activeSkill.evidence[project.slug] ? selectedStyle : idleStyle)}>
                {project.label}
              </Link>
            </div>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="border-t border-border pt-4 text-sm leading-relaxed">
        <h3 className="mb-2 font-medium text-foreground">{activeSkill.label} in practice</h3>
        <ul className="space-y-2 text-secondary-foreground">
          {projectNodes.map((project) => {
            const evidence = activeSkill.evidence[project.slug];
            return evidence && (
              <li key={project.slug}>
                <strong className="font-medium text-foreground">{project.label}.</strong> {evidence}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
