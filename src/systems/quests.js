// Clan jobs (data/quests.json) and village growth. Plain functions on the save object,
// no Phaser, so they are tested by `node tests/logic.mjs`.
//
// save.quests[clan] = { step, progress, met }
//   step: index of the current job (jobs.length = all done, building built)
//   progress: count toward the current job
// A job is "ready" when progress >= count; talking to the clan bird turns it in.

export const CLANS = ['elang', 'celepuk', 'bangau', 'murai'];

export function ensureQuests(save, quests) {
  save.quests = save.quests || {};
  for (const clan of Object.keys(quests)) {
    save.quests[clan] = save.quests[clan] || { step: 0, progress: 0, met: false };
  }
  return save.quests;
}

export function currentJob(save, quests, clan) {
  const q = save.quests[clan];
  return q ? quests[clan].jobs[q.step] || null : null;
}

export function isReady(save, quests, clan) {
  const job = currentJob(save, quests, clan);
  return !!job && save.quests[clan].progress >= job.count;
}

export function allDone(save, quests, clan) {
  return save.quests[clan].step >= quests[clan].jobs.length;
}

// Something happened in the game. Returns the jobs that moved: [{ clan, job, progress, ready }].
export function record(save, quests, type, target = null) {
  const moved = [];
  for (const clan of Object.keys(quests)) {
    const job = currentJob(save, quests, clan);
    if (!job || job.type !== type) continue;
    if (job.target && job.target !== target) continue;
    const q = save.quests[clan];
    if (q.progress >= job.count) continue;
    q.progress += 1;
    moved.push({ clan, job, progress: q.progress, ready: q.progress >= job.count });
  }
  return moved;
}

// Jobs that were already achieved before they started (a boss beaten earlier).
export function catchUp(save, quests, clan) {
  const job = currentJob(save, quests, clan);
  if (job && job.type === 'boss' && save.bosses && save.bosses[job.target]) {
    save.quests[clan].progress = job.count;
  }
}

// Talk to the clan bird with a ready job: next job starts; the last one builds their building.
// Returns { built: buildingId | null, next: job | null } or null when nothing was ready.
export function turnIn(save, quests, clan) {
  if (!isReady(save, quests, clan)) return null;
  const q = save.quests[clan];
  q.step += 1;
  q.progress = 0;
  save.clans[clan] = (save.clans[clan] || 0) + 1;
  let built = null;
  if (allDone(save, quests, clan)) {
    built = quests[clan].building;
    if (!save.village.built.includes(built)) save.village.built.push(built);
  } else {
    catchUp(save, quests, clan);
  }
  return { built, next: currentJob(save, quests, clan) };
}
