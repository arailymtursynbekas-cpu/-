import React, { useState } from 'react';
import { Check, Plus, Trophy, X } from 'lucide-react';
import { POINTS_PER_TROPHY, Student } from '../types/trainer';

interface StudentSwitcherModalProps {
  students: Student[];
  activeStudentId: string;
  onSelect: (id: string) => void;
  onCreate: (payload: {
    name: string;
    group: string;
    age?: number;
    targetSpeedSec: number;
  }) => void;
  onClose: () => void;
}

export const StudentSwitcherModal: React.FC<StudentSwitcherModalProps> = ({
  students,
  activeStudentId,
  onSelect,
  onCreate,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [group, setGroup] = useState('Младшая группа · Уровень 1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({
      name,
      group,
      targetSpeedSec: 1.0,
    });
    setName('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Выбор активного ученика"
    >
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="font-display text-lg font-bold text-stone-900">
            Выбор ученика
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 max-h-64 overflow-y-auto divide-y divide-stone-100">
          {students.map((stu) => {
            const active = stu.id === activeStudentId;
            return (
              <button
                key={stu.id}
                type="button"
                onClick={() => {
                  onSelect(stu.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between gap-3 py-3 px-3 rounded-lg text-left transition-colors cursor-pointer ${
                  active ? 'bg-amber-50 text-stone-900' : 'hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-stone-900">{stu.name}</div>
                  <div className="text-xs text-stone-500">{stu.group}</div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] font-mono text-stone-600 tabular-nums">
                    <span>Баллы: {stu.points} ({stu.points % POINTS_PER_TROPHY}/{POINTS_PER_TROPHY})</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                      <Trophy className="w-3 h-3 text-amber-600" />
                      {stu.trophies}
                    </span>
                  </div>
                </div>
                {active && <Check className="w-4 h-4 text-amber-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-5 pt-4 border-t border-stone-200 space-y-3">
          <div className="text-xs font-semibold text-stone-700">Быстро добавить нового ученика</div>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Имя и фамилия"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
          />
          <input
            type="text"
            value={group}
            onChange={(e) => setGroup(e.target.value)}
            placeholder="Группа"
            className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] py-2.5 text-sm font-bold text-stone-900 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить и выбрать</span>
          </button>
        </form>
      </div>
    </div>
  );
};
