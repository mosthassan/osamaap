import React, { useEffect, useState } from 'react';
import { Award, Check, Lock, Star, Volume2 } from 'lucide-react';
import { ACHIEVEMENTS, GARAGE_ITEMS } from '../engine/progression';
import { CompanionConfig, GarageCategory } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { OsamaHeroAvatar } from './OsamaHeroAvatar';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';

interface HeroesGarageProps {
  stars: number;
  companion: CompanionConfig;
  unlockedAchievements: string[];
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onSelectGarageItem: (itemId: string) => 'equipped' | 'unlocked' | 'insufficient_stars' | 'not_found';
}

type TreasureTab = GarageCategory | 'achievements';

const TABS: { id: TreasureTab; label: string }[] = [
  { id: 'vehicle', label: 'السيارات' },
  { id: 'color', label: 'الألوان' },
  { id: 'roof', label: 'الكؤوس والكرات' },
  { id: 'tire', label: 'الإطارات' },
  { id: 'decal', label: 'الملصقات' },
  { id: 'achievements', label: 'الأوسمة' },
];

export const HeroesGarage: React.FC<HeroesGarageProps> = ({
  stars,
  companion,
  unlockedAchievements,
  voiceEnabled,
  sfxEnabled,
  onSelectGarageItem,
}) => {
  const [activeTab, setActiveTab] = useState<TreasureTab>('vehicle');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    void playAudio(
      'treasure_intro',
      'كنز الأبطال ومعرض الجوائز! افتح سيارات الشاص والسباق والكرات والكؤوس بنجومك يا أسامة!',
      voiceEnabled
    );
  }, [voiceEnabled]);

  const isEquipped = (item: (typeof GARAGE_ITEMS)[number]) => {
    if (item.category === 'vehicle') return companion.vehicle === item.value;
    if (item.category === 'color') return companion.color === item.value;
    if (item.category === 'tire') return companion.tire === item.value;
    if (item.category === 'decal') return companion.decal === item.value;
    if (item.category === 'roof') return companion.roof === item.value;
    return false;
  };

  const handleItemClick = (item: (typeof GARAGE_ITEMS)[number]) => {
    const result = onSelectGarageItem(item.id);
    if (result === 'unlocked') {
      playSound('fanfare', sfxEnabled);
      void playDadPraiseOrSpeak(
        'win_treasure',
        `مبروك يا أسامة! فتحت جائزة ${item.name}!`,
        voiceEnabled
      );
      setFeedback(`تم فتح وتجهيز: ${item.name}`);
    } else if (result === 'equipped') {
      playSound('engine', sfxEnabled);
      void playAudio('', `رائع! ${item.name}!`, voiceEnabled);
      setFeedback(`تم اختيار: ${item.name}`);
    } else if (result === 'insufficient_stars') {
      playSound('error', sfxEnabled);
      void playAudio(
        'treasure_need_stars',
        'نحتاج نجوماً أكثر يا أسامة! العب وتعلم لتربح نجوماً!',
        voiceEnabled
      );
      setFeedback(`تحتاج إلى ${item.cost} ${item.cost <= 10 ? 'نجوم' : 'نجمة'}`);
    }
  };

  const filteredItems = GARAGE_ITEMS.filter((item) => item.category === activeTab);

  return (
    <section className="space-y-5" aria-label="كنز الأبطال ومعرض الجوائز">
      {/* Live Reward Showcase */}
      <div className="clay-card p-6 bg-gradient-to-b from-amber-50/70 to-white">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                void playAudio(
                  'treasure_intro',
                  'هنا كنز الأبطال! افتح الشاص وسيارة السباق والكرات الذهبية بنجومك!',
                  true
                )
              }
              aria-label="استمع لوصف معرض الجوائز"
              className="clay-btn flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-stone-950 cursor-pointer shrink-0"
            >
              <Volume2 className="h-6 w-6" />
            </button>
            <div>
              <h2 className="font-display text-2xl font-black text-stone-900">
                كنز الأبطال
              </h2>
              <p className="text-sm font-bold text-stone-500">
                معرض جوائز أسامة من سيارات الشاص والسباق والكرات
              </p>
            </div>
          </div>

          <div className="clay-inset flex items-center gap-2 px-4 py-2">
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
            <span className="font-display text-xl font-black tabular-nums text-amber-700">
              {stars}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-[330px]">
          <OsamaHeroAvatar mode="driver" companion={companion} mood="excited" headlightsOn />
        </div>

        {feedback && (
          <p className="mt-2 text-center font-display text-sm font-extrabold text-emerald-700">
            {feedback}
          </p>
        )}
      </div>

      {/* Category Tabs */}
      <div className="clay-inset flex flex-wrap gap-1.5 p-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setFeedback(null);
            }}
            className={`min-h-[48px] flex-1 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-amber-400 text-stone-950 shadow-md'
                : 'text-stone-700 hover:bg-white/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Rewards Grid or Achievements */}
      {activeTab !== 'achievements' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const unlocked = companion.unlockedIds.includes(item.id);
            const active = isEquipped(item);

            return (
              <button
                key={item.id}
                type="button"
                aria-label={`${item.name} - ${active ? 'مجهز حاليا' : unlocked ? 'مفتوح' : `${item.cost} ${item.cost <= 10 ? 'نجوم' : 'نجمة'}`}`}
                onClick={() => handleItemClick(item)}
                className={`clay-tile flex min-h-[104px] items-center justify-between gap-3 p-4 text-right cursor-pointer ${
                  active ? 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-300' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.previewHex ? (
                    <span
                      className="h-12 w-12 rounded-2xl border-2 border-stone-800/20 shadow-inner shrink-0"
                      style={{ backgroundColor: item.previewHex }}
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 shrink-0">
                      <GameItemSVG
                        icon={
                          item.category === 'vehicle'
                            ? item.value === 'racecar'
                              ? 'racecar'
                              : 'shas'
                            : item.category === 'tire'
                              ? 'tire'
                              : item.value === 'football'
                                ? 'football'
                                : item.value === 'trophy'
                                  ? 'trophy'
                                  : 'shas'
                        }
                        className="w-11 h-11"
                      />
                    </div>
                  )}
                  <div>
                    <p className="font-display text-base font-black text-stone-900">
                      {item.name}
                    </p>
                    <p className="text-xs font-bold text-stone-500">
                      {active
                        ? 'مجهّز حالياً'
                        : unlocked
                          ? 'مفتوح'
                          : `${item.cost} ${item.cost <= 10 ? 'نجوم' : 'نجمة'}`}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {active ? (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <Check className="h-5 w-5" />
                    </span>
                  ) : unlocked ? (
                    <span className="rounded-xl bg-stone-100 px-3 py-2 text-xs font-extrabold text-stone-700">
                      اختر
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-xl bg-amber-100 px-3 py-2 text-xs font-black text-amber-800 tabular-nums">
                      <Lock className="h-3.5 w-3.5" />
                      {item.cost}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((badge) => {
            const isEarned = unlockedAchievements.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`clay-card p-5 flex items-center gap-4 ${
                  isEarned ? 'bg-amber-50/70 border-amber-300' : 'opacity-65'
                }`}
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl shrink-0 ${
                    isEarned ? 'bg-amber-400 text-stone-950' : 'bg-stone-200 text-stone-500'
                  }`}
                >
                  <Award className="h-7 w-7" />
                </div>
                <div>
                  <h3 className="font-display text-base font-black text-stone-900">
                    {badge.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-stone-600">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
