'use client';

import React, { useState } from 'react';
import { ChevronDown, Leaf, Compass, Ruler, Sparkles, CheckCircle2 } from 'lucide-react';

interface ProductAccordionsProps {
  fabricDetails: string;
  terroirOrigin: string;
  modelMeasurements?: string;
  careGuide: string;
  categorySlug?: string;
}

export function ProductAccordions({
  fabricDetails,
  terroirOrigin,
  modelMeasurements,
  careGuide,
}: ProductAccordionsProps) {
  // Keep first accordion open by default for immediate sensory connection
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    fabric: true,
    terroir: false,
    sizing: false,
    care: false,
  });

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const sections = [
    {
      id: 'fabric',
      title: 'Fabric Composition & Botanical Dyes',
      icon: Leaf,
      badge: 'GOTS Certified',
      content: (
        <div className="space-y-3 text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
          <p>{fabricDetails}</p>
          <div className="p-3.5 rounded-xl bg-sage/5 dark:bg-sage/10 border border-sage/20 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage dark:text-sage-light">
              <CheckCircle2 className="w-4 h-4" />
              <span>Pure Botanical Chemistry</span>
            </div>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              Dyed solely with living plant botanicals (wild indigo, madder root, French lavender, raw marigold). 100% free of azo dyes, formaldehyde, petrochemical softeners, and heavy metal mordants.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'terroir',
      title: 'Terroir & Provenance',
      icon: Compass,
      badge: terroirOrigin.split('·')[0]?.trim() || 'Ethical Guild',
      content: (
        <div className="space-y-3 text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
          <p>
            Harvested and crafted in <strong className="text-stone-800 dark:text-stone-100 font-medium">{terroirOrigin}</strong>.
          </p>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Woven in heritage micro-guilds powered by 100% renewable solar energy. Sun-cured on open drying meadows to fix botanical pigments naturally without energy-intensive heat chambers.
          </p>
          <div className="flex items-center gap-3 pt-1 text-xs text-stone-500 dark:text-stone-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" /> Zero Waste Guild
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" /> Living Wage Certified
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sage" /> Carbon Neutral Freight
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'sizing',
      title: 'Fit, Silhouette & Sizing',
      icon: Ruler,
      content: (
        <div className="space-y-3 text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
          {modelMeasurements && (
            <div className="p-3 rounded-xl bg-sand-100 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800 text-xs">
              <strong className="block text-stone-800 dark:text-stone-200 mb-0.5">Model Dimensions:</strong>
              <p className="text-stone-600 dark:text-stone-400">{modelMeasurements}</p>
            </div>
          )}
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Engineered with a mindful, fluid silhouette intended to drape softly against the body. If you desire a more structured fit, consider ordering one size down from your usual size.
          </p>
          {/* Quick measurement table */}
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-400 uppercase tracking-wider text-[10px]">
                  <th className="py-1.5 pr-3">Size</th>
                  <th className="py-1.5 px-3">Bust / Chest</th>
                  <th className="py-1.5 px-3">Waist</th>
                  <th className="py-1.5 pl-3">Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800/50 text-stone-700 dark:text-stone-300">
                <tr>
                  <td className="py-1.5 pr-3 font-semibold">XS</td>
                  <td className="py-1.5 px-3">32–34"</td>
                  <td className="py-1.5 px-3">24–26"</td>
                  <td className="py-1.5 pl-3">48"</td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-3 font-semibold">S</td>
                  <td className="py-1.5 px-3">34–36"</td>
                  <td className="py-1.5 px-3">26–28"</td>
                  <td className="py-1.5 pl-3">49"</td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-3 font-semibold">M</td>
                  <td className="py-1.5 px-3">36–38"</td>
                  <td className="py-1.5 px-3">28–30"</td>
                  <td className="py-1.5 pl-3">50"</td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-3 font-semibold">L</td>
                  <td className="py-1.5 px-3">38–41"</td>
                  <td className="py-1.5 px-3">30–33"</td>
                  <td className="py-1.5 pl-3">51"</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ),
    },
    {
      id: 'care',
      title: 'Mindful Care & Heirloom Longevity',
      icon: Sparkles,
      content: (
        <div className="space-y-3 text-sm text-stone-600 dark:text-stone-300 leading-relaxed font-sans">
          <p>{careGuide}</p>
          <ul className="text-xs space-y-1.5 text-stone-500 dark:text-stone-400 list-disc list-inside">
            <li>Never tumble dry or expose directly to blazing midday sun.</li>
            <li>Store away from cedar mothballs; use pure organic lavender sachets.</li>
            <li>Steam gently or press on low setting while slightly damp.</li>
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div className="divide-y divide-stone-200/80 dark:divide-stone-800 border-y border-stone-200/80 dark:border-stone-800">
      {sections.map((section) => {
        const isOpen = !!openSections[section.id];
        const Icon = section.icon;

        return (
          <div key={section.id} className="py-4">
            <button
              type="button"
              onClick={() => toggleSection(section.id)}
              className="w-full flex items-center justify-between text-left group focus:outline-none"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-lg bg-sand-100 dark:bg-stone-900 text-sage dark:text-sage-light group-hover:bg-sage/10 transition-colors">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="font-serif text-base sm:text-lg text-stone-900 dark:text-stone-100 font-normal group-hover:text-sage dark:group-hover:text-sage-light transition-colors">
                  {section.title}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {section.badge && (
                  <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase bg-sage/10 text-sage dark:text-sage-light border border-sage/20">
                    {section.badge}
                  </span>
                )}
                <ChevronDown
                  className={`w-4 h-4 text-stone-400 group-hover:text-sage transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {isOpen && (
              <div className="mt-3 pl-11 pr-2 animate-in fade-in duration-200">
                {section.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
