import type { PaginatedData, TicketItem, TicketQueryParams } from '@/types/models'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function mockFetchTickets(params: TicketQueryParams): Promise<PaginatedData<TicketItem>> {
  await delay(400)
  if (params.page < 1) {
    throw new Error('页码不能小于 1')
  }
  return {
    items: [
      {
        id: 101,
        ticketNo: 'TK-2026-001',
        title: '内网知识库上传 PDF 一直处于 indexing 状态',
        customerName: '张工',
        status: 'open',
        priority: 'high',
        createdAt: '2026-11-30 10:00:00',
        updatedAt: '2026-11-30 10:05:00',
      },
    ],
    total: 1,
    page: params.page,
    pageSize: params.pageSize,
  }
}

// 练习 1：try / catch / finally 防止 loading 死锁
export async function runExercise1() {
  let loading = true
  try {
    const res = await mockFetchTickets({ page: 1, pageSize: 10 })
    console.log('成功拉取工单数:', res.total, res.items)
  } catch (err) {
    console.error('拉取失败:', err instanceof Error ? err.message : err)
  } finally {
    loading = false
    console.log('loading 已安全关闭:', loading)
  }
}

// 练习 2：Promise.all 并发拉取首屏多接口
export async function runExercise2() {
  const start = Date.now()

  const fetchPendingCount = async () => {
    await delay(300)
    return 12
  }
  const fetchDocCount = async () => {
    await delay(300)
    return 48
  }
  const fetchModelHealth = async () => {
    await delay(300)
    return { provider: 'ollama', ok: true }
  }

  const [pendingTickets, totalDocs, modelHealth] = await Promise.all([
    fetchPendingCount(),
    fetchDocCount(),
    fetchModelHealth(),
  ])

  console.log('首屏并发加载完成:', { pendingTickets, totalDocs, modelHealth })
  console.log(`总耗时约 ${Date.now() - start} ms`)
}

// 练习 3：Promise.race 给慢速接口加超时兜底
export function withTimeout<T>(task: Promise<T>, timeoutMs: number): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(`请求超时（超过 ${timeoutMs}ms）`)), timeoutMs)
  })
  return Promise.race([task, timeoutPromise])
}

export async function runExercise3() {
  const slowAiCall = async (): Promise<string> => {
    await delay(3000)
    return 'AI 回答完成'
  }

  try {
    const answer = await withTimeout(slowAiCall(), 1500)
    console.log(answer)
  } catch (err) {
    console.warn('触发超时兜底:', err instanceof Error ? err.message : err)
  }
}