import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { useSegmentation } from './use-segmentation'

const client = vi.hoisted(() => ({ init: vi.fn(), segment: vi.fn(), dispose: vi.fn() }))
vi.mock('./segmentation-client', () => ({
  createDefaultWorker: vi.fn(),
  createSegmentationClient: () => client,
}))

it('stops after model initialization fails and allows an explicit retry', async () => {
  const error = { kind: 'network', reason: 'offline' }
  client.init.mockRejectedValueOnce(error).mockResolvedValueOnce({ backend: 'wasm' })
  const bitmap = { close: vi.fn() } as unknown as ImageBitmap
  const { result, unmount } = renderHook(useSegmentation)
  await act(async () => {
    await expect(result.current.segment(bitmap)).rejects.toEqual(error)
  })
  expect(client.segment).not.toHaveBeenCalled()
  expect(result.current.error).toEqual(error)
  expect(result.current.state).toBe('error')

  await act(async () => {
    await result.current.segment({} as ImageBitmap)
  })
  expect(client.init).toHaveBeenCalledTimes(2)
  expect(client.segment).toHaveBeenCalledOnce()
  expect(result.current.state).toBe('ready')
  expect(result.current.error).toBeNull()
  unmount()
})
