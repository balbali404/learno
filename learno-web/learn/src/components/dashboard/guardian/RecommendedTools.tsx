'use client';

import Image, { type StaticImageData } from 'next/image';
import {
  Blocks,
  BrainCircuit,
  CircleCheckBig,
  Compass,
  ExternalLink,
  Hand,
  MessageCircleHeart,
} from 'lucide-react';
import interactiveLearningImage from '../../../../Recommanded tools Images(Gardian dashboard)/interactive-learning.jpg.jpeg';
import buildConfidenceImage from '../../../../Recommanded tools Images(Gardian dashboard)/build-confidence.jpg.webp';
import handsOnExplorationImage from '../../../../Recommanded tools Images(Gardian dashboard)/hands-on-exploration.jpg.png';
import problemSolvingImage from '../../../../Recommanded tools Images(Gardian dashboard)/problem-solving.jpg.png';
import socialInteractionImage from '../../../../Recommanded tools Images(Gardian dashboard)/social-interaction.jpg.png';
import structuredSupportImage from '../../../../Recommanded tools Images(Gardian dashboard)/structured-support.jpg.webp';

interface RecommendedTool {
  id: string;
  title: string;
  description: string;
  purpose: string;
  source: string;
  imageSrc: StaticImageData;
  imageAlt: string;
  href: string;
  icon: typeof Blocks;
}

const RECOMMENDED_TOOLS: RecommendedTool[] = [
  {
    id: 'interactive-learning',
    title: 'Interactive Learning',
    description:
      'Engaging tools that transform learning into interactive experiences, helping children stay focused and actively involved.',
    purpose:
      'Improves attention and engagement for children with ADHD and learning difficulties.',
    source: 'Understood.org',
    imageSrc: interactiveLearningImage,
    imageAlt: 'Interactive robotics and digital learning tools for children',
    href: 'https://www.understood.org/en/articles/what-is-hands-on-learning',
    icon: BrainCircuit,
  },
  {
    id: 'build-confidence',
    title: 'Build Confidence',
    description:
      'Simple and achievable challenges that encourage children to progress step by step.',
    purpose: 'Builds self-confidence and reduces frustration through small wins.',
    source: 'Child Mind Institute',
    imageSrc: buildConfidenceImage,
    imageAlt: 'Confidence-building educational robotics activities',
    href: 'https://www.childmind.org/article/how-to-build-confidence-in-kids/',
    icon: CircleCheckBig,
  },
  {
    id: 'hands-on-exploration',
    title: 'Hands-on Exploration',
    description:
      'Learning through physical interaction, experimentation, and discovery.',
    purpose: 'Helps children who learn better through movement and touch.',
    source: 'NAEYC',
    imageSrc: handsOnExplorationImage,
    imageAlt: 'Hands-on exploration with robotics and sensory learning kits',
    href: 'https://www.naeyc.org/resources/topics/play',
    icon: Hand,
  },
  {
    id: 'problem-solving',
    title: 'Problem Solving',
    description:
      'Activities that develop logical thinking and step-by-step reasoning.',
    purpose: 'Strengthens cognitive and structured problem-solving skills.',
    source: 'Edutopia',
    imageSrc: problemSolvingImage,
    imageAlt: 'Problem-solving activity using educational robots',
    href: 'https://www.edutopia.org/article/teaching-problem-solving-skills',
    icon: Compass,
  },
  {
    id: 'social-interaction',
    title: 'Social Interaction',
    description:
      'Encourages communication and interaction in a safe environment.',
    purpose:
      'Supports social skill development, especially for children with autism.',
    source: 'Autism Speaks',
    imageSrc: socialInteractionImage,
    imageAlt: 'Collaborative social interaction learning session for children',
    href: 'https://www.autismspeaks.org/social-skills-and-autism',
    icon: MessageCircleHeart,
  },
  {
    id: 'structured-support',
    title: 'Structured Support',
    description:
      'Guided activities with clear steps adapted to each child&apos;s pace.',
    purpose: 'Provides routine and structure for better learning outcomes.',
    source: 'Reading Rockets',
    imageSrc: structuredSupportImage,
    imageAlt: 'Structured support plan using guided learning tools',
    href: 'https://www.readingrockets.org/article/structured-literacy-instruction-students-dyslexia',
    icon: Blocks,
  },
];

export function RecommendedTools() {
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-semibold text-[#2C3E50]">Recommended Learning Tools</h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Carefully selected tools that support your child&apos;s learning through interactive,
              hands-on, and engaging experiences.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-[#BFDBFE] bg-[#EBF4FF] px-3 py-2 text-xs font-semibold text-[#1D4ED8]">
            <BrainCircuit size={14} />
            Neurodiverse-friendly tools
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {RECOMMENDED_TOOLS.map((tool) => {
          const Icon = tool.icon;

          return (
            <article
              key={tool.id}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full bg-gray-100">
                <Image
                  src={tool.imageSrc}
                  alt={tool.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/15 to-transparent" />
              </div>

              <div className="space-y-4 p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EBF4FF] text-[#1D4ED8]">
                    <Icon size={16} />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold text-[#2C3E50]">{tool.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600">{tool.description}</p>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Purpose</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700">{tool.purpose}</p>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Trusted source: {tool.source}
                  </span>
                  <a
                    href={tool.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Opens trusted educational resource"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#EBF4FF] px-3 py-1.5 text-sm font-semibold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE]"
                  >
                    Learn More
                    <span aria-hidden="true">↗</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
