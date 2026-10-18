// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ModelSelectionControl } from '../src/client/ModelSelect.tsx'
import type { ModelDirectoryState } from '../src/client/directory.ts'
import { zh } from '../src/client/locales.ts'

afterEach(cleanup)

it('lets a caller own selection without a Session and removes its portaled menu on unmount', async () => {
  const state: ModelDirectoryState = {
    current: { provider: 'provider', model: 'flash', reasoningEffort: 'high' },
    routable: true, status: 'ready', pending: null, error: null, failures: [],
    groups: [{ id: 'provider', name: 'Provider', models: [{
      id: 'flash', name: 'Flash', reasoning: {
        efforts: [{ id: 'high', name: 'High' }, { id: 'max', name: 'Max' }],
        defaultEffort: 'high',
      },
    }] }],
  }
  const select = vi.fn(async () => ({ ok: true as const, value: undefined }))
  const load = vi.fn()
  const view = render(<ModelSelectionControl state={state} available locked={false}
    load={load} select={select} t={key => zh[key as keyof typeof zh] ?? key} />)
  fireEvent.click(screen.getByRole('button', { name: /选择模型/ }))
  fireEvent.click(screen.getByRole('menuitem', { name: /推理等级/ }))
  await expect(`${screen.getAllByRole('menuitemradio').map(row => row.textContent).join('\n')}\n`)
    .toMatchFileSnapshot('./expected/temporary-model-menu.txt')
  await act(async () => { fireEvent.click(screen.getByRole('menuitemradio', { name: 'Max' })) })
  expect(select).toHaveBeenCalledWith({ provider: 'provider', model: 'flash', reasoningEffort: 'max' })
  expect(state.current?.reasoningEffort).toBe('high')
  expect(load).toHaveBeenCalledOnce()
  fireEvent.click(screen.getByRole('button', { name: /选择模型/ }))
  expect(screen.getByRole('menu', { name: '模型与推理等级' })).toBeTruthy()
  view.unmount()
  expect(screen.queryByRole('menu')).toBeNull()
})
