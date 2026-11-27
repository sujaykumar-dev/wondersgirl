'use client';

import React, { useState } from 'react';
import { Sparkles, Crown, Shield, Check, Lock, Gift, Truck, Zap, Info, ArrowUpRight } from 'lucide-react';

interface WondersCircleProps {
  currentTier?: 'Silver Sage' | 'Golden Ochre' | 'Obsidian Sanctum';
  currentPoints?: number;
}

const TIERS = [
  {
    name: 'Silver Sage',
    minPoints: 0,
    maxPoints: 499,
    multiplier: '1.0x Points',
    color: 'from-stone-400 to-sage-600',
    badgeBg: 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-300 dark:border-stone-700',
    perks: [
      { text: '1 point per $1 spent on organic silks and knits', icon: Zap },
      { text: 'Complimentary carbon-neutral ground shipping over $500', icon: Truck },
      { text: 'Seasonal Provence harvest drop alerts', icon: Sparkles },
      { text: 'Terroir Certificate of Authenticity with every parcel', icon: Shield },
    ],
  },
  {
    name: 'Golden Ochre',
    minPoints: 500,
    maxPoints: 1499,
    multiplier: '1.5x Points',
    color: 'from-amber-600 to-yellow-500',
    badgeBg: 'bg-amber-100/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-800',
    perks: [
      { text: '1.5x points multiplier on all conscious purchases', icon: Zap },
      { text: '48-hour private early access to limited capsule releases', icon: Sparkles },
      { text: 'Complimentary Botanical Silk pH Wash gift on all orders', icon: Gift },
      { text: 'Private Atelier stylist & terroir care concierge', icon: Crown },
      { text: 'Exclusive access to Archive Vault releases', icon: Shield },
    ],
  },
  {
    name: 'Obsidian Sanctum',
    minPoints: 1500,
    maxPoints: 5000,
    multiplier: '2.0x Points',
    color: 'from-emerald-700 to-stone-900',
    badgeBg: 'bg-stone-900 dark:bg-stone-100 text-stone-100 dark:text-stone-900 border-stone-800 dark:border-stone-200',
    perks: [
      { text: '2.0x points multiplier on all orders', icon: Zap },
      { text: 'Complimentary Worldwide Expedited Express Air on all orders (no minimum)', icon: Truck },
      { text: 'Annual bespoke hand-loomed Ahimsa peace silk scarf gift ($280 value)', icon: Gift },
      { text: 'Direct private WhatsApp concierge to master artisans in Provence', icon: Crown },
      { text: 'Invitation to annual intimate Provence harvest salon & retreat', icon: Sparkles },
    ],
  },
];

export function WondersCircleWidget({
  currentTier = 'Golden Ochre',
  currentPoints = 680,
}: WondersCircleProps) {
  const [selectedTierName, setSelectedTierName] = useState<string>(currentTier);

  // Compute tier advancement
  const currentTierObj = TIERS.find((t) => t.name === currentTier) || TIERS[1];
  const nextTierObj = TIERS.find((t) => t.minPoints > currentTierObj.minPoints);

  const pointsToNext = nextTierObj ? Math.max(0, nextTierObj.minPoints - currentPoints) : 0;
  const progressPercent = nextTierObj
    ? Math.min(100, Math.round(((currentPoints - currentTierObj.minPoints) / (nextTierObj.minPoints - currentTierObj.minPoints)) * 100))
    : 100;

  const viewTier = TIERS.find((t) => t.name === selectedTierName) || currentTierObj;
  const isViewTierUnlocked = currentPoints >= viewTier.minPoints;

  return (
    <div className="bg-stone-50/90 dark:bg-[#181d19]/90 border border-stone-200/90 dark:border-stone-800/90 rounded-2xl p-6 sm:p-8 backdrop-blur-md shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80 dark:border-stone-800/80">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-serif uppercase tracking-widest text-sage-800 dark:text-sage-400 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            VIP Wonders Circle
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-stone-900 dark:text-stone-50 font-normal">
            Patron Sanctuary Status
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className={`px-3.5 py-1.5 rounded-full text-xs font-medium border flex items-center gap-1.5 ${currentTierObj.badgeBg}`}>
            <Crown className="w-3.5 h-3.5" />
            <span>{currentTier}</span>
          </div>
          <div className="text-right">
            <span className="block text-2xl font-serif font-light text-stone-900 dark:text-stone-100">
              {currentPoints} <span className="text-xs font-sans text-stone-500 uppercase tracking-wider">pts</span>
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar towards Next Tier */}
      {nextTierObj && (
        <div className="py-6 border-b border-stone-200/80 dark:border-stone-800/80">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-stone-600 dark:text-stone-400">
              Advancement to <strong className="text-stone-900 dark:text-stone-200">{nextTierObj.name}</strong>
            </span>
            <span className="font-medium text-stone-800 dark:text-stone-300">
              {pointsToNext} points to unlock
            </span>
          </div>
          <div className="w-full h-2.5 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-600 to-sage-600 rounded-full transition-all duration-700 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] text-stone-500 dark:text-stone-400 mt-1.5">
            <span>{currentTierObj.minPoints} pts</span>
            <span>{progressPercent}% towards next allocation tier</span>
            <span>{nextTierObj.minPoints} pts</span>
          </div>
        </div>
      )}

      {/* Tier Explorer Tabs */}
      <div className="pt-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {TIERS.map((tier) => {
            const isCurrent = tier.name === currentTier;
            const isSelected = tier.name === selectedTierName;
            return (
              <button
                key={tier.name}
                onClick={() => setSelectedTierName(tier.name)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all shrink-0 flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-stone-900 dark:bg-stone-100 text-stone-50 dark:text-stone-900 border-stone-900 dark:border-stone-100 shadow-sm'
                    : 'bg-white dark:bg-[#121613] text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:border-stone-400'
                }`}
              >
                <span>{tier.name}</span>
                {isCurrent && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Tier Perks Card */}
        <div className="mt-4 p-5 bg-white dark:bg-[#121613] border border-stone-200 dark:border-stone-800 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-stone-500 dark:text-stone-400 block">
                {viewTier.multiplier}
              </span>
              <h3 className="font-serif text-lg text-stone-900 dark:text-stone-100">
                {viewTier.name} Privileges
              </h3>
            </div>
            {isViewTierUnlocked ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                <Check className="w-3 h-3" /> Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800 px-2.5 py-1 rounded-full">
                <Lock className="w-3 h-3" /> Locked ({viewTier.minPoints} pts needed)
              </span>
            )}
          </div>

          <ul className="space-y-3">
            {viewTier.perks.map((perk, idx) => {
              const Icon = perk.icon;
              return (
                <li key={idx} className="flex items-start gap-3 text-xs text-stone-700 dark:text-stone-300">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    isViewTierUnlocked
                      ? 'bg-sage-100 dark:bg-sage-950/60 text-sage-800 dark:text-sage-300'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-400'
                  }`}>
                    <Icon className="w-3 h-3" />
                  </div>
                  <span className={isViewTierUnlocked ? '' : 'text-stone-500 dark:text-stone-500'}>
                    {perk.text}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Earning Guide */}
        <div className="mt-4 p-4 bg-stone-100/60 dark:bg-stone-900/40 rounded-xl flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-stone-500 shrink-0" />
            <span>Earn 1 pt per $1 spent · 50 pts for terroir garment care reviews · 100 pts on birthday</span>
          </div>
          <button className="text-sage-800 dark:text-sage-400 font-medium hover:underline inline-flex items-center gap-0.5 shrink-0 ml-2">
            Terms <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
