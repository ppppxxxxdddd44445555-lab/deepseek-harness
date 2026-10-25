/** Validation for text-only storyboard edits that retain narration and timing. */
import { StudioError } from './storage.mjs';

/**
 * Validate optional revision data before calling the planning model.
 * @param revision Feedback, original shots and optional zero-based shot index; undefined means a new plan.
 * @param duration Required total duration in seconds.
 * @returns The supplied revision, or undefined for a new plan.
 */
export function validateStoryboardRevision(revision, duration) {
  if (revision === undefined) return;
  if (!revision || typeof revision !== 'object' || typeof revision.feedback !== 'string'
    || !revision.feedback.trim() || revision.feedback.length > 3000
    || !Array.isArray(revision.shots) || !revision.shots.length || revision.shots.length > 30
    || revision.shots.some(shot => !shot || typeof shot.prompt !== 'string' || !shot.prompt.trim()
      || typeof shot.narration !== 'string' || !Number.isInteger(shot.duration) || shot.duration < 1 || shot.duration > 60)
    || revision.shots.reduce((sum, shot) => sum + shot.duration, 0) !== duration
    || (revision.shotIndex !== undefined && (!Number.isInteger(revision.shotIndex) || revision.shotIndex < 0 || revision.shotIndex >= revision.shots.length))) {
    throw new StudioError('invalid-plan-revision', '请填写修改意见，并确认当前分镜和目标时长一致。');
  }
  return revision;
}

/**
 * Reject edits to narration, timing or shots outside the requested scope.
 * @param shots Returned planning shots.
 * @param revision Validated revision, or undefined for a new plan.
 */
export function checkStoryboardRevision(shots, revision) {
  if (revision === undefined) return;
  if (!Array.isArray(shots) || shots.length !== revision.shots.length || shots.some((shot, index) => {
    const original = revision.shots[index];
    return !shot || shot.narration !== original.narration || shot.duration !== original.duration
      || (revision.shotIndex !== undefined && revision.shotIndex !== index && shot.prompt !== original.prompt);
  })) throw new StudioError('invalid-plan-revision', '修改超出了所选镜头，或改变了台词和时长，原分镜已保留，请调整意见后重试。');
}
