import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Lock, Volume2 } from 'lucide-react';
import { HeroMission } from '../engine/types';
import { GameItemSVG } from './ShasGraphics';
import { GoldCoinSVG } from './CoinChestGraphics';
import { playAudio, playDadPraiseOrSpeak, playSound } from '../engine/audio';
import { ParentGateModal } from './ParentGateModal';
import { ConfettiBurst } from './ConfettiBurst';

interface RealMissionsProps {
  missions: HeroMission[];
  voiceEnabled: boolean;
  sfxEnabled: boolean;
  onCompleteMission: (missionId: string) => void;
}

export const RealMissions: React.FC<RealMissionsProps> = ({
  missions,
  voiceEnabled,
  sfxEnabled,
  onCompleteMission,
}) => {
  const [pendingMission, setPendingMission] = useState<HeroMission | null>(null);
  const [celebratedMission, setCelebratedMission] = useState<HeroMission | null>(null);

  useEffect(() => {
    void playAudio(
      'missions_intro',
      'مهام البطل الحقيقي يا أسامة! أنجز أعمالك الجميلة في البيت ليفتح بابا وماما لك العملات الذهبية!',
      voiceEnabled
    );
  }, [voiceEnabled]);

  const handleGateSuccess = () => {
    if (!pendingMission) return;
    const completed = pendingMission;
    setPendingMission(null);
    onCompleteMission(completed.id);
    playSound('fanfare', sfxEnabled);
    void playDadPraiseOrSpeak(
      'win_mission',
      `بارك الله فيك يا أسامة! أنت بطل حقيقي وأنجزت ${completed.title}!`,
      voiceEnabled
    );
    setCelebratedMission(completed);
  };

  return (
    <section className="space-y-5" aria-label="مهام البطل الحقيقي">
      <div className="clay-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              void playAudio(
                'missions_intro',
                'مهام البطل الحقيقي خارج الشاشة! أنجزها في البيت ثم اطلب من بابا أو ماما فتح المكافأة!',
                true
              )
            }
            aria-label="إعادة نطق شرح المهام"
            className="clay-btn flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-stone-950 cursor-pointer shrink-0"
          >
            <Volume2 className="h-7 w-7" />
          </button>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-black text-stone-900">
              مهام البطل الحقيقي
            </h2>
            <p className="text-sm font-bold text-stone-500">
              أعمال رائعة في البيت تفتح عملاتها الذهبية ببوابة الأب
            </p>
          </div>
        </div>

        <span className="font-display text-sm font-extrabold text-emerald-700 tabular-nums">
          المنجز اليوم: {missions.filter((m) => m.completedToday).length} / {missions.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {missions.map((mission) => (
          <motion.div
            key={mission.id}
            whileHover={{ y: -2 }}
            className={`clay-card p-5 flex items-center justify-between gap-4 ${
              mission.completedToday ? 'bg-emerald-50/80 border-emerald-300' : ''
            }`}
          >
            <div className="flex items-center gap-4 min-w-0">
              <button
                type="button"
                onClick={() =>
                  void playAudio(
                    mission.voicePromptAudioId || `mission_${mission.icon}`,
                    mission.voicePrompt,
                    true
                  )
                }
                aria-label={`استمع لمهمة ${mission.title}`}
                className="clay-surface-warm flex h-18 w-18 items-center justify-center p-2 shrink-0 cursor-pointer"
              >
                <GameItemSVG icon={mission.icon} className="w-14 h-14" />
              </button>
              <div className="min-w-0">
                <h3 className="font-display text-lg font-black text-stone-900 truncate">
                  {mission.title}
                </h3>
                <div className="mt-1 flex items-center gap-1.5 text-amber-700 font-bold text-sm">
                  <GoldCoinSVG className="h-5 w-5" />
                  <span className="tabular-nums">+{mission.stars} عملات ذهبية</span>
                </div>
              </div>
            </div>

            {mission.completedToday ? (
              <div className="flex min-h-[56px] items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shrink-0">
                <CheckCircle2 className="h-5 w-5" />
                <span>تمت!</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  void playAudio(
                    mission.voicePromptAudioId || `mission_${mission.icon}`,
                    mission.voicePrompt,
                    voiceEnabled
                  );
                  setPendingMission(mission);
                }}
                className="clay-btn flex min-h-[56px] items-center gap-2 bg-amber-400 px-5 py-2.5 text-sm font-black text-stone-950 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Lock className="h-4 w-4" />
                <span>أنجزتها!</span>
              </button>
            )}
          </motion.div>
        ))}
      </div>

      <ParentGateModal
        open={pendingMission !== null}
        title="تأكيد الوالدين"
        description={
          pendingMission ? `لتأكيد إنجاز: ${pendingMission.title}` : undefined
        }
        onClose={() => setPendingMission(null)}
        onSuccess={handleGateSuccess}
      />

      <ConfettiBurst
        visible={celebratedMission !== null}
        starsEarned={celebratedMission?.stars ?? 0}
        title="بطل حقيقي في البيت!"
        subtitle={
          celebratedMission
            ? `أحسنت يا أسامة في: ${celebratedMission.title}`
            : ''
        }
        onContinue={() => setCelebratedMission(null)}
      />
    </section>
  );
};
