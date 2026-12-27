import { doc, serverTimestamp, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { ALL_ACHIEVEMENTS } from '../data/achievementsData';
import { AdminUserFullInspection } from '../services/adminManagementService';
import { recordAdminAuditLog } from '../services/adminConfigService';
import { getLocalDateKey } from './localDate';

export type IntegrityIssueSeverity = 'low' | 'medium' | 'high';

export type IntegrityIssueKind =
  | 'duplicate_achievements'
  | 'orphan_achievement_ids'
  | 'missing_achievement_dates'
  | 'duplicate_collectibles'
  | 'xp_floor_mismatch'
  | 'leaderboard_xp_mismatch'
  | 'invalid_active_slot';

export interface IntegrityIssue {
  id: string;
  kind: IntegrityIssueKind;
  severity: IntegrityIssueSeverity;
  title: string;
  probableCause: string;
  affectedRecordsCount: number;
  estimatedXpDelta: number;
  autoRepairable: boolean;
  impactDescription: string;
  details: string[];
}

export interface IntegritySimulationPreview {
  targetUid: string;
  targetName: string;
  selectedIssueCount: number;
  affectedBuckets: string[];
  xpBefore: number;
  xpAfter: number;
  xpDelta: number;
  plannedFixes: string[];
  risks: string[];
}

const VALID_ACH_IDS = new Set(ALL_ACHIEVEMENTS.map((a) => a.id));

/**
 * Read-only integrity inspection for a single user profile (zero mutations).
 */
export function analyzeUserIntegrity(
  inspection: AdminUserFullInspection,
  leaderboardXp?: number | null,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const { progress, activeProfile } = inspection;

  // 1. Duplicate achievement IDs
  const achCounts = new Map<string, number>();
  for (const id of progress.unlockedAchievementIds) {
    achCounts.set(id, (achCounts.get(id) ?? 0) + 1);
  }
  const dupAchs = Array.from(achCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([id, count]) => `${id} (${count}x)`);
  if (dupAchs.length > 0) {
    issues.push({
      id: 'issue_dup_achievements',
      kind: 'duplicate_achievements',
      severity: 'medium',
      title: 'Conquistas duplicadas no histórico do perfil',
      probableCause: 'Concorrência entre sincronização offline e gravação em nuvem antes da deduplicação.',
      affectedRecordsCount: dupAchs.length,
      estimatedXpDelta: 0,
      autoRepairable: true,
      impactDescription: 'Deduplica unlockedAchievementIds preservando todas as datas de desbloqueio.',
      details: dupAchs.slice(0, 10),
    });
  }

  // 2. Orphan / unknown achievement IDs
  const orphanAchs = Array.from(new Set(progress.unlockedAchievementIds)).filter(
    (id) => !VALID_ACH_IDS.has(id),
  );
  if (orphanAchs.length > 0) {
    issues.push({
      id: 'issue_orphan_achievements',
      kind: 'orphan_achievement_ids',
      severity: 'low',
      title: 'Identificadores de conquista legados/desconhecidos',
      probableCause: 'IDs de versão alpha anterior que não existem mais no catálogo atual (340 conquistas).',
      affectedRecordsCount: orphanAchs.length,
      estimatedXpDelta: 0,
      autoRepairable: true,
      impactDescription: 'Remove apenas IDs inexistentes do array unlockedAchievementIds sem alterar XP.',
      details: orphanAchs.slice(0, 10),
    });
  }

  // 3. Missing unlock dates on unlocked achievements
  const validUnlocked = Array.from(new Set(progress.unlockedAchievementIds)).filter((id) =>
    VALID_ACH_IDS.has(id),
  );
  const missingDates = validUnlocked.filter((id) => !progress.achievementUnlockDates[id]);
  if (missingDates.length > 0) {
    issues.push({
      id: 'issue_missing_dates',
      kind: 'missing_achievement_dates',
      severity: 'low',
      title: 'Conquistas sem registro de data de desbloqueio',
      probableCause: 'Conquistas desbloqueadas antes da introdução de achievementUnlockDates (v0.4.8).',
      affectedRecordsCount: missingDates.length,
      estimatedXpDelta: 0,
      autoRepairable: true,
      impactDescription: 'Preenche datas ausentes com a data de referência mais segura sem inventar progresso.',
      details: missingDates.slice(0, 8),
    });
  }

  // 4. Duplicate collectibles
  const colSet = new Set<string>();
  const dupCollectibles: string[] = [];
  for (const c of progress.collectedFlashcardIds) {
    if (colSet.has(c)) dupCollectibles.push(c);
    colSet.add(c);
  }
  if (dupCollectibles.length > 0) {
    issues.push({
      id: 'issue_dup_collectibles',
      kind: 'duplicate_collectibles',
      severity: 'medium',
      title: 'Flashcards/colecionáveis duplicados',
      probableCause: 'Coleta repetida antes da consolidação do módulo Colecionáveis.',
      affectedRecordsCount: dupCollectibles.length,
      estimatedXpDelta: 0,
      autoRepairable: true,
      impactDescription: 'Remove IDs duplicados em collectedFlashcardIds mantendo todos os cards únicos.',
      details: dupCollectibles.slice(0, 10),
    });
  }

  // 5. Minimum XP consistency against unlocked achievements
  if (activeProfile) {
    const achievementsXpFloor = validUnlocked.reduce((acc, id) => {
      const found = ALL_ACHIEVEMENTS.find((a) => a.id === id);
      return acc + (found?.xpReward ?? 0);
    }, 0);
    if (activeProfile.xp < achievementsXpFloor) {
      const diff = achievementsXpFloor - activeProfile.xp;
      issues.push({
        id: 'issue_xp_floor',
        kind: 'xp_floor_mismatch',
        severity: 'high',
        title: 'XP do perfil inferior ao piso das conquistas válidas',
        probableCause: 'Falha parcial de gravação ou sincronização anterior entre perfil e bucket de progresso.',
        affectedRecordsCount: 1,
        estimatedXpDelta: diff,
        autoRepairable: true,
        impactDescription: `Recompõe ${diff} XP faltantes no perfil para alinhar ao mínimo comprovado pelas conquistas.`,
        details: [`XP atual: ${activeProfile.xp}`, `Mínimo das conquistas: ${achievementsXpFloor}`],
      });
    }

    if (typeof leaderboardXp === 'number' && leaderboardXp !== activeProfile.xp) {
      issues.push({
        id: 'issue_leaderboard_mismatch',
        kind: 'leaderboard_xp_mismatch',
        severity: 'medium',
        title: 'Divergência entre XP do perfil e entrada pública do Ranking',
        probableCause: 'Usuário atualizou XP localmente ou via intervenção admin antes do próximo sync do ranking.',
        affectedRecordsCount: 1,
        estimatedXpDelta: 0,
        autoRepairable: false,
        impactDescription: 'Será alinhado automaticamente no próximo sync do estudante ou ao abrir o Ranking.',
        details: [`Perfil: ${activeProfile.xp} XP`, `Ranking: ${leaderboardXp} XP`],
      });
    }
  }

  // 6. Invalid activeProfileSlot reference
  if (
    inspection.profiles.length > 0 &&
    !inspection.profiles.some((p) => p.slot === inspection.activeProfileSlot)
  ) {
    issues.push({
      id: 'issue_invalid_slot',
      kind: 'invalid_active_slot',
      severity: 'medium',
      title: 'Slot de perfil ativo aponta para perfil inexistente',
      probableCause: 'Exclusão de perfil anterior sem atualização de activeProfileSlot.',
      affectedRecordsCount: 1,
      estimatedXpDelta: 0,
      autoRepairable: true,
      impactDescription: `Aponta activeProfileSlot para "${inspection.profiles[0].slot}".`,
      details: [`Atual: ${inspection.activeProfileSlot}`, `Válido encontrado: ${inspection.profiles[0].slot}`],
    });
  }

  return issues;
}

export function simulateIntegrityRepair(
  inspection: AdminUserFullInspection,
  issues: IntegrityIssue[],
  selectedIssueIds: string[],
): IntegritySimulationPreview {
  const chosen = issues.filter((i) => selectedIssueIds.includes(i.id) && i.autoRepairable);
  const xpBefore = inspection.activeProfile?.xp ?? 0;
  const xpDelta = chosen.reduce((sum, i) => sum + i.estimatedXpDelta, 0);
  const affectedBuckets = new Set<string>();
  const plannedFixes: string[] = [];
  const risks: string[] = [];

  for (const issue of chosen) {
    plannedFixes.push(`${issue.title}: ${issue.impactDescription}`);
    if (
      issue.kind === 'duplicate_achievements' ||
      issue.kind === 'orphan_achievement_ids' ||
      issue.kind === 'missing_achievement_dates' ||
      issue.kind === 'duplicate_collectibles'
    ) {
      affectedBuckets.add('study_data/progress');
    }
    if (issue.kind === 'xp_floor_mismatch') {
      affectedBuckets.add(`profiles/${inspection.activeProfile?.slot ?? 'slot_1'}`);
    }
    if (issue.kind === 'invalid_active_slot') {
      affectedBuckets.add(`users/${inspection.uid}`);
    }
  }

  if (xpDelta > 0) {
    risks.push('O incremento de XP afetará a posição do estudante no Ranking após o próximo sync.');
  }
  if (chosen.some((i) => i.kind === 'orphan_achievement_ids')) {
    risks.push('IDs legados fora do catálogo oficial serão removidos do histórico de conquistas.');
  }

  return {
    targetUid: inspection.uid,
    targetName: inspection.displayName,
    selectedIssueCount: chosen.length,
    affectedBuckets: Array.from(affectedBuckets),
    xpBefore,
    xpAfter: Math.max(0, xpBefore + xpDelta),
    xpDelta,
    plannedFixes,
    risks,
  };
}

export async function executeSafeIntegrityRepair(params: {
  actorUid: string;
  inspection: AdminUserFullInspection;
  issues: IntegrityIssue[];
  selectedIssueIds: string[];
  justification: string;
}): Promise<{ ok: boolean; message: string; error?: string }> {
  const cleanReason = params.justification.trim().slice(0, 240);
  if (cleanReason.length < 4) {
    return {
      ok: false,
      message: 'Informe uma justificativa obrigatória para executar o reparo.',
      error: 'Justificativa obrigatória (mínimo 4 caracteres).',
    };
  }

  const chosen = params.issues.filter(
    (i) => params.selectedIssueIds.includes(i.id) && i.autoRepairable,
  );
  if (chosen.length === 0) {
    return {
      ok: false,
      message: 'Nenhuma inconsistência reparável selecionada.',
      error: 'Selecione ao menos um item reparável.',
    };
  }

  const { inspection } = params;
  const slot = inspection.activeProfile?.slot ?? inspection.activeProfileSlot ?? 'slot_1';
  const todayStr = getLocalDateKey();

  try {
    // Update progress bucket if any progress fix is selected
    const needsProgressUpdate = chosen.some(
      (i) =>
        i.kind === 'duplicate_achievements' ||
        i.kind === 'orphan_achievement_ids' ||
        i.kind === 'missing_achievement_dates' ||
        i.kind === 'duplicate_collectibles',
    );
    if (needsProgressUpdate) {
      const progRef = doc(db, 'users', inspection.uid, 'profiles', slot, 'study_data', 'progress');
      const progSnap = await getDoc(progRef);
      if (progSnap.exists()) {
        const prog = progSnap.data() as Record<string, unknown>;
        let nextAchs = Array.from(
          new Set(
            Array.isArray(prog.unlockedAchievementIds)
              ? prog.unlockedAchievementIds.filter((x): x is string => typeof x === 'string')
              : [],
          ),
        );
        if (chosen.some((i) => i.kind === 'orphan_achievement_ids')) {
          nextAchs = nextAchs.filter((id) => VALID_ACH_IDS.has(id));
        }

        const nextDates =
          prog.achievementUnlockDates && typeof prog.achievementUnlockDates === 'object'
            ? { ...(prog.achievementUnlockDates as Record<string, string>) }
            : {};
        if (chosen.some((i) => i.kind === 'missing_achievement_dates')) {
          const fallbackDate =
            inspection.activeProfile?.joinedAtIso?.slice(0, 10) ||
            inspection.activeProfile?.lastActiveDate ||
            todayStr;
          for (const id of nextAchs) {
            if (VALID_ACH_IDS.has(id) && !nextDates[id]) {
              nextDates[id] = /^\d{4}-\d{2}-\d{2}$/.test(fallbackDate) ? fallbackDate : todayStr;
            }
          }
        }

        const nextCollectibles = Array.from(
          new Set(
            Array.isArray(prog.collectedFlashcardIds)
              ? prog.collectedFlashcardIds.filter((x): x is string => typeof x === 'string')
              : [],
          ),
        );

        await updateDoc(progRef, {
          unlockedAchievementIds: nextAchs.slice(0, 400),
          achievementUnlockDates: nextDates,
          collectedFlashcardIds: nextCollectibles.slice(0, 500),
          revision: (typeof prog.revision === 'number' ? prog.revision : 1) + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Update profile XP floor if selected
    const xpIssue = chosen.find((i) => i.kind === 'xp_floor_mismatch');
    if (xpIssue && xpIssue.estimatedXpDelta > 0) {
      const profRef = doc(db, 'users', inspection.uid, 'profiles', slot);
      const profSnap = await getDoc(profRef);
      if (profSnap.exists()) {
        const p = profSnap.data() as Record<string, unknown>;
        const curXp = typeof p.xp === 'number' ? p.xp : 0;
        const nextXp = Math.min(1_000_000, curXp + xpIssue.estimatedXpDelta);
        const curHist = Array.isArray(p.xpHistory) ? [...p.xpHistory] : [];
        await updateDoc(profRef, {
          xp: nextXp,
          xpHistory: [...curHist, { date: todayStr, xp: nextXp, source: 'integrity_repair' }].slice(
            -60,
          ),
          revision: (typeof p.revision === 'number' ? p.revision : 1) + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }

    // Update activeProfileSlot if invalid
    if (
      chosen.some((i) => i.kind === 'invalid_active_slot') &&
      inspection.profiles.length > 0
    ) {
      await updateDoc(doc(db, 'users', inspection.uid), {
        activeProfileSlot: inspection.profiles[0].slot,
        updatedAt: serverTimestamp(),
      });
    }

    const summary = `Executou reparo de integridade (${chosen.length} item(ns)) em ${inspection.displayName}: ${cleanReason}`;
    await recordAdminAuditLog({
      actorUid: params.actorUid,
      category: 'integrity',
      module: 'adminIntegrityRepair',
      severity: 'warn',
      action: 'repair_user_integrity',
      settingKey: `users/${inspection.uid}/${slot}`,
      previousValue: chosen.map((c) => c.kind).join(','),
      nextValue: 'repaired',
      targetUid: inspection.uid,
      resourceType: 'integrity_repair',
      resourceId: `${inspection.uid}/${slot}`,
      justification: cleanReason,
      reversible: false,
      result: 'success',
      summary,
    });

    return { ok: true, message: summary };
  } catch (err) {
    return {
      ok: false,
      message: 'Erro ao executar reparo seguro.',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
