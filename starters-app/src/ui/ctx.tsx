import { createContext, useContext } from 'react';
import type { Attempt, SessionRec, Settings } from '../types';
export interface AppCtx {
  attempts: Attempt[]; sessions: SessionRec[]; settings: Settings;
  reload: () => Promise<void>; setSettings: (s: Settings) => void;
  go: (r: Route) => void;
}
export type Route =
  | { p: 'home' } | { p: 'study' } | { p: 'exam' } | { p: 'history' } | { p: 'parent' } | { p: 'sources' } | { p: 'vocab' }
  | { p: 'run'; run: RunSpec; again?: () => RunSpec } | { p: 'examflow'; runs: RunSpec[] };
export interface RunSpec { title: string; kind: 'practice' | 'exam'; mode: 'paper' | 'digital' | 'both'; skill: import('../types').Skill; short: boolean; questions: import('../types').Question[]; minutes: number | null; maxPlays: number | null; partLabels?: Record<number, string> }
export const Ctx = createContext<AppCtx>(null as unknown as AppCtx);
export const useApp = () => useContext(Ctx);
