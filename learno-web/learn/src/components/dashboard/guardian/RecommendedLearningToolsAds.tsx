'use client';

import Link from 'next/link';
import Image, { type StaticImageData } from 'next/image';
import interactiveLearningImage from '../../../../Recommanded tools Images(Gardian dashboard)/interactive-learning.jpg.jpeg';
import buildConfidenceImage from '../../../../Recommanded tools Images(Gardian dashboard)/build-confidence.jpg.webp';
import handsOnExplorationImage from '../../../../Recommanded tools Images(Gardian dashboard)/hands-on-exploration.jpg.png';
import problemSolvingImage from '../../../../Recommanded tools Images(Gardian dashboard)/problem-solving.jpg.png';
import socialInteractionImage from '../../../../Recommanded tools Images(Gardian dashboard)/social-interaction.jpg.png';
import structuredSupportImage from '../../../../Recommanded tools Images(Gardian dashboard)/structured-support.jpg.webp';

interface PartnerToolAd {
  id: string;
  title: string;
  description: string;
  benefit: string;
  imageSrc: StaticImageData;
  imageAlt: string;
  href: string;
}

const PARTNER_TOOL_ADS: PartnerToolAd[] = [
  {
    id: 'interactive-learning',
    title: 'Interactive Learning',
    description:
      'Engaging robotics and smart tools that transform lessons into active experiences.',
    benefit: 'Improves attention and engagement for children with ADHD and learning difficulties.',
    imageSrc: interactiveLearningImage,
    imageAlt: 'Interactive robotics learning kit for children',
    href: '#',
  },
  {
    id: 'build-confidence',
    title: 'Build Confidence',
    description:
      'Simple challenge paths with measurable wins to keep motivation high.',
    benefit: 'Builds self-confidence and reduces frustration through step-by-step progress.',
    imageSrc: buildConfidenceImage,
    imageAlt: 'Confidence-building educational robot activities',
    href: '#',
  },
  {
    id: 'hands-on-exploration',
    title: 'Hands-on Exploration',
    description:
      'Physical interaction and experimentation that make abstract concepts easier to grasp.',
    benefit: 'Helps children who learn best through movement, touch, and discovery.',
    imageSrc: handsOnExplorationImage,
    imageAlt: 'Hands-on exploration toolkit and robotics blocks',
    href: '#',
  },
  {
    id: 'problem-solving',
    title: 'Problem Solving',
    description:
      'Structured missions that develop logic, sequencing, and independent thinking.',
    benefit: 'Strengthens cognitive flexibility and problem-solving skills.',
    imageSrc: problemSolvingImage,
    imageAlt: 'Child using robotics challenge for problem solving',
    href: '#',
  },
  {
    id: 'social-interaction',
    title: 'Social Interaction',
    description:
      'Partner activities designed for safe communication and collaborative play.',
    benefit: 'Supports social skill growth, especially for children with autism.',
    imageSrc: socialInteractionImage,
    imageAlt: 'Collaborative social interaction learning game',
    href: '#',
  },
  {
    id: 'structured-support',
    title: 'Structured Support',
    description:
      'Clear guided routines that adapt to each child&apos;s pace and sensory profile.',
    benefit: 'Provides structure and predictable learning flow for better outcomes.',
    imageSrc: structuredSupportImage,
    imageAlt: 'Structured support planner with guided activities',
    href: '#',
  },
];

export function RecommendedLearningToolsAds() {
  return (
    <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-[#2C3E50]">Recommended Learning Tools</h3>
          <p className="mt-1 text-sm text-gray-600 leading-relaxed">
            Carefully selected partner tools to support neurodiverse learning through interactive,
            hands-on, and engaging experiences.
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-[#BFDBFE] bg-[#EBF4FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
          Partner Spotlight
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PARTNER_TOOL_ADS.map((tool) => (
          <article
            key={tool.id}
            className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="relative aspect-[4/3] w-full bg-gray-100">
              <Image
                src={tool.imageSrc}
                alt={tool.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover"
              />
            </div>

            <div className="space-y-3 p-4">
              <h4 className="text-base font-semibold text-[#2C3E50]">{tool.title}</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{tool.description}</p>
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-[#2C3E50]">Why it works:</span> {tool.benefit}
              </p>

              <Link
                href={tool.href}
                className="inline-flex items-center rounded-lg border border-[#BFDBFE] bg-[#EBF4FF] px-3 py-1.5 text-sm font-semibold text-[#1D4ED8] hover:bg-[#DBEAFE]"
              >
                Learn More
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
