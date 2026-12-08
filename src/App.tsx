import React, { useMemo, useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import {
  addSessionRecord,
  addStudentRecord,
  loadDatabase,
  removeStudentRecord,
  resetDatabaseToSeed,
  saveDatabase,
} from './data/database';
import { SessionRecord, TrainerDatabase, TrainingConfig, TrainingMode } from './types/trainer';
import { getModeMeta } from './utils/mathEngine';
import { ModeGrid } from './components/ModeGrid';
import { SettingsView } from './components/SettingsView';
import { TrainingStage } from './components/TrainingStage';
import { AbacusSandboxView } from './components/AbacusSandboxView';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AboutMethodologyView } from './components/AboutMethodologyView';
import { StudentSwitcherModal } from './components/StudentSwitcherModal';
import { BrandLogo } from './components/BrandLogo';

type AppTab = 'trainer' | 'abacus' | 'stats' | 'about';
type TrainerStep = 'modes' | 'settings' | 'stage';

export default function App() {
  const [db, setDb] = useState<TrainerDatabase>(() => loadDatabase());
  const [activeTab, setActiveTab] = useState<AppTab>('trainer');
  const [trainerStep, setTrainerStep] = useState<TrainerStep>('modes');
  const [showStudentModal, setShowStudentModal] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [config, setConfig] = useState<TrainingConfig>({
    mode: 'simple',
    digits: 1,
    speed: 1.0,
    rows: 5,
    displayMode: 'digits',
    soundEnabled: true,
    voiceEnabled: false,
  });

  const activeStudent = useMemo(
    () => db.students.find((s) => s.id === db.activeStudentId) ?? db.students[0],
    [db.students, db.activeStudentId]
  );

  const activeStudentStats = useMemo(() => {
    if (!activeStudent) return { count: 0, accuracy: null };
    const list = db.sessions.filter((s) => s.studentId === activeStudent.id);
    if (list.length === 0) return { count: 0, accuracy: null };
    const ok = list.filter((s) => s.isCorrect).length;
    return {
      count: list.length,
      accuracy: Math.round((ok / list.length) * 100),
    };
  }, [db.sessions, activeStudent]);

  const handleSelectMode = (mode: TrainingMode) => {
    const meta = getModeMeta(mode);
    setConfig((prev) => ({
      ...prev,
      mode,
      digits:
        meta.minDigits && prev.digits < meta.minDigits
          ? meta.minDigits
          : prev.digits,
    }));
    setTrainerStep('settings');
  };

  const handleRecordSession = (record: Omit<SessionRecord, 'id' | 'timestamp'>) => {
    setDb((prev) => addSessionRecord(prev, record));
  };

  const handleSelectActiveStudent = (studentId: string) => {
    setDb((prev) => saveDatabase({ ...prev, activeStudentId: studentId }));
  };

  const handleAddStudent = (payload: {
    name: string;
    group: string;
    age?: number;
    targetSpeedSec: number;
  }) => {
    setDb((prev) => addStudentRecord(prev, payload));
  };

  const handleRemoveStudent = (studentId: string) => {
    setDb((prev) => removeStudentRecord(prev, studentId));
  };

  const handleImportDatabase = (nextDb: TrainerDatabase) => {
    setDb(saveDatabase(nextDb));
  };

  const handleResetDatabase = () => {
    setDb(resetDatabaseToSeed());
  };

  const navigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab === 'trainer') {
      setTrainerStep('modes');
    }
    setMobileMenuOpen(false);
  };

  const navItems: { id: AppTab; label: string }[] = [
    { id: 'trainer', label: 'Тренажёр' },
    { id: 'abacus', label: 'Абакус' },
    { id: 'stats', label: 'Статистика' },
    { id: 'about', label: 'О методике' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-stone-900">
      {/* Top Bar Contract: Zone 1 (Wordmark) — Zone 2 (4 Nav Links) — Zone 3 (1 Primary Action) */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title with Logo */}
          <button
            type="button"
            onClick={() => navigateTab('trainer')}
            className="inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandLogo size="sm" />
            <span>БҮРКІТ</span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Основная навигация"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-amber-500 text-stone-900 font-semibold'
                      : 'border-transparent hover:text-stone-900 hover:border-stone-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Active Student Switcher) + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowStudentModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-3.5 py-2 text-xs sm:text-sm font-bold text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer max-w-[190px]"
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {activeStudent ? activeStudent.name.split(' ')[0] : 'Ученик'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Меню"
              className="md:hidden rounded-lg p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTab(item.id)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                  activeTab === item.id
                    ? 'bg-amber-50 text-stone-900 font-semibold'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'trainer' && trainerStep === 'modes' && (
          <ModeGrid
            onSelectMode={handleSelectMode}
            activeStudent={activeStudent}
            studentSessionCount={activeStudentStats.count}
            studentAccuracy={activeStudentStats.accuracy}
            onOpenStats={() => setActiveTab('stats')}
          />
        )}

        {activeTab === 'trainer' && trainerStep === 'settings' && (
          <SettingsView
            config={config}
            onChange={setConfig}
            onBack={() => setTrainerStep('modes')}
            onStart={() => setTrainerStep('stage')}
          />
        )}

        {activeTab === 'trainer' && trainerStep === 'stage' && (
          <TrainingStage
            config={config}
            studentId={activeStudent?.id ?? 'stu-default'}
            studentName={activeStudent?.name ?? 'Ученик'}
            onBackToModes={() => setTrainerStep('modes')}
            onBackToSettings={() => setTrainerStep('settings')}
            onRecordSession={handleRecordSession}
          />
        )}

        {activeTab === 'abacus' && <AbacusSandboxView />}

        {activeTab === 'stats' && (
          <AnalyticsDashboard
            db={db}
            onSelectActiveStudent={handleSelectActiveStudent}
            onAddStudent={handleAddStudent}
            onRemoveStudent={handleRemoveStudent}
            onImportDatabase={handleImportDatabase}
            onResetDatabase={handleResetDatabase}
          />
        )}

        {activeTab === 'about' && (
          <AboutMethodologyView onGoToTrainer={() => navigateTab('trainer')} />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <span>© {new Date().getFullYear()} БҮРКІТ оқу орталығы · Тренажёр ментальной арифметики</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigateTab('stats')}
              className="hover:text-stone-900 underline underline-offset-4 cursor-pointer"
            >
              Панель преподавателя и JSON-база
            </button>
          </div>
        </div>
      </footer>

      {showStudentModal && (
        <StudentSwitcherModal
          students={db.students}
          activeStudentId={db.activeStudentId}
          onSelect={handleSelectActiveStudent}
          onCreate={handleAddStudent}
          onClose={() => setShowStudentModal(false)}
        />
      )}
    </div>
  );
}
