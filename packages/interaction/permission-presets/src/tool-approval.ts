/** Per-call approval enforcement for configured file and command tools. */
import type { Context } from '@deepseek-ai/cordis'
import type { Session } from '@deepseek-ai/dsh-session'
import type { PreToolDecision, ToolExecution } from '@deepseek-ai/dsh-tools'

/** A tool requiring approval, optionally limited to named editor commands. */
export interface ToolApprovalRule {
  /** Registered tool name. */
  tool: string
  /** Matching `command` arguments; omitted or empty covers every call of the tool. */
  commands?: string[]
}

/**
 * Require one approval for each matching execution; other policies may still deny it.
 * @param ctx - Tools and approval services owned by the permission plugin's child scope.
 * @param rules - Rules for the current session, or none outside Request approval mode.
 */
export function installToolApproval(ctx: Context, rules: (session: Session) => readonly ToolApprovalRule[]): void {
  const approved = new WeakSet<ToolExecution>()
  const active = new Set<Promise<void>>()
  const lifetime = new AbortController()
  const closing = (): boolean => lifetime.signal.aborted
  const requiresApproval = (exec: ToolExecution): boolean => exec.agent !== undefined && rules(exec.agent.session).some((rule) => {
    if (rule.tool !== exec.name) return false
    if (rule.commands === undefined || rule.commands.length === 0) return true
    const args = exec.arguments
    return args !== null && typeof args === 'object' && 'command' in args
      && typeof args.command === 'string' && rule.commands.includes(args.command)
  })
  ctx.effect(function* () {
    yield ctx.tools.guard(exec => requiresApproval(exec) && !approved.delete(exec)
      ? 'This operation requires your approval before execution.' : undefined)
    yield ctx.on('tools/pre-execute', async (exec, next): Promise<PreToolDecision> => {
      const downstream = await next()
      if (downstream.kind !== 'allow' || !requiresApproval(exec) || exec.agent === undefined) return downstream
      if (closing()) return { kind: 'cancel' }
      const done = Promise.withResolvers<void>()
      active.add(done.promise)
      try {
        const outcome = await ctx.approval.request({
          agent: exec.agent, toolName: exec.name, callId: exec.callId,
          reason: 'Request approval mode requires permission before this file change or command.',
          displayReason: {
            en: 'Approve this file change or command before it runs.',
            zh: '执行此文件修改或命令前，需要你批准',
          },
          signal: AbortSignal.any([exec.signal, lifetime.signal]),
        })
        if (closing() || exec.signal.aborted || outcome === 'cancelled') return { kind: 'cancel' }
        if (outcome !== 'allowed-once') return { kind: 'deny', reason: 'The operation was not approved; nothing was executed.' }
        approved.add(exec)
        return downstream
      } finally {
        active.delete(done.promise)
        done.resolve()
      }
    }, { prepend: true })
    yield async () => {
      lifetime.abort()
      await Promise.allSettled([...active])
    }
  }, 'permission: tool approval lifecycle')
}
