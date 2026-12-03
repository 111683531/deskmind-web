<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { deleteKbDoc, fetchKbDocs, uploadKbDoc, type KbDocItem } from '@/api/knowledge'
import { createTicket } from '@/api/ticket'

interface CitationItem {
  docId: number
  docTitle: string
  chunkIndex: number
  snippet: string
  score: number
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  citations?: CitationItem[]
}

const router = useRouter()
const authStore = useAuthStore()
const isAdmin = computed(() => authStore.userInfo?.role === 'admin')

const docs = ref<KbDocItem[]>([])
const loadingDocs = ref(false)
const uploading = ref(false)

const question = ref('')
const streaming = ref(false)
const messages = ref<ChatMessage[]>([
  {
    role: 'assistant',
    content: '你好！在左侧上传企业制度或手册（支持 .pdf / .docx / .md / .txt），再向我提问即可体验基于 pgvector 混合检索的流式问答。',
  },
])

async function loadDocs() {
  loadingDocs.value = true
  try {
    docs.value = await fetchKbDocs()
  } finally {
    loadingDocs.value = false
  }
}

onMounted(loadDocs)

async function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  uploading.value = true
  try {
    const res = await uploadKbDoc(file)
    ElMessage.success(`《${res.title}》已提交后台异步解析，请稍候片刻`)
    await loadDocs()
    // 上传后自动轮询两次，实时看到 indexing -> ready 状态变化
    setTimeout(loadDocs, 1800)
    setTimeout(loadDocs, 4500)
  } catch (err: unknown) {
    ElMessage.error(err instanceof Error ? err.message : '上传失败')
  } finally {
    uploading.value = false
    input.value = ''
  }
}

async function handleDeleteDoc(doc: KbDocItem) {
  try {
    await ElMessageBox.confirm(`确认删除知识库文档《${doc.title}》吗？`, '提示', { type: 'warning' })
    await deleteKbDoc(doc.id)
    ElMessage.success('文档已删除')
    await loadDocs()
  } catch (err: unknown) {
    if (err !== 'cancel') ElMessage.error('删除失败')
  }
}

async function escalateToTicket(aiMsgIndex: number) {
  const prevUserMsg = messages.value[aiMsgIndex - 1]
  const aiMsg = messages.value[aiMsgIndex]
  const title = prevUserMsg?.role === 'user' ? prevUserMsg.content : '来自 AI 问答的咨询工单'
  try {
    const created = await createTicket({
      title: title.slice(0, 180),
      customerName: authStore.userInfo?.username || '内部员工',
      priority: 'high',
      aiDraftReply: aiMsg?.content || '',
    })
    ElMessage.success(`已转为人工工单 ${created.ticketNo}`)
    await router.push('/tickets')
  } catch {
    ElMessage.error('转工单失败')
  }
}

async function handleSend() {
  const q = question.value.trim()
  if (!q || streaming.value) return

  messages.value.push({ role: 'user', content: q })
  messages.value.push({ role: 'assistant', content: '', citations: [] })
  const aiIdx = messages.value.length - 1
  question.value = ''
  streaming.value = true

  try {
    const resp = await fetch(`${import.meta.env.VITE_API_BASE_URL}/chat/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify({ question: q }),
    })

    if (!resp.ok || !resp.body) throw new Error(`请求失败 (${resp.status})`)

    const reader = resp.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''

    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed.startsWith('data:')) continue
        const payload = trimmed.slice(5).trim()
        if (payload === '[DONE]') continue
        try {
          const parsed = JSON.parse(payload) as { delta?: string; citations?: CitationItem[] }
          const target = messages.value[aiIdx]
          if (!target) continue
          if (parsed.citations) target.citations = parsed.citations
          if (parsed.delta) target.content += parsed.delta
        } catch {
          // 忽略非 JSON 行
        }
      }
    }
  } catch (err: unknown) {
    ElMessage.error(err instanceof Error ? err.message : '流式问答失败')
  } finally {
    streaming.value = false
  }
}
</script>

<template>
  <div class="kb-grid">
    <el-card v-loading="loadingDocs" shadow="never">
      <template #header>
        <div class="card-header">
          <strong>知识库文档（{{ docs.length }}）</strong>
          <label class="upload-btn">
            {{ uploading ? '上传中...' : '+ 上传文档' }}
            <input
              type="file"
              accept=".txt,.md,.pdf,.docx"
              :disabled="uploading"
              style="display: none"
              @change="handleFileChange"
            />
          </label>
        </div>
      </template>

      <div v-if="docs.length === 0" class="empty-tip">
        暂无文档，点击右上角上传 .pdf / .docx / .md / .txt
      </div>

      <div v-for="doc in docs" :key="doc.id" class="doc-item">
        <div class="doc-main">
          <div class="doc-title">
            {{ doc.title }}
            <el-tag
              size="small"
              :type="doc.status === 'ready' ? 'success' : doc.status === 'failed' ? 'danger' : 'warning'"
              style="margin-left: 6px"
            >
              {{ doc.status === 'ready' ? '已就绪' : doc.status === 'failed' ? '失败' : '解析中' }}
            </el-tag>
          </div>
          <div class="doc-meta">{{ doc.chunkCount }} 个片段 · {{ doc.fileSizeKb }} KB · {{ doc.createdAt }}</div>
        </div>
        <el-button v-if="isAdmin" type="danger" link size="small" @click="handleDeleteDoc(doc)">
          删除
        </el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <strong>企业 RAG 智能问答（pgvector 混合检索）</strong>
          <el-tag size="small" type="success">{{ streaming ? '检索生成中...' : '就绪' }}</el-tag>
        </div>
      </template>

      <div class="chat-box">
        <div
          v-for="(msg, idx) in messages"
          :key="idx"
          :class="['msg-row', msg.role === 'user' ? 'msg-user' : 'msg-ai']"
        >
          <div class="msg-bubble">
            <div>{{ msg.content || '...' }}</div>
            <div v-if="msg.citations && msg.citations.length > 0" class="citation-box">
              <div class="citation-title">参考来源（原文引用）：</div>
              <div v-for="(c, cIdx) in msg.citations" :key="cIdx" class="citation-item">
                <strong>《{{ c.docTitle }}》片段 #{{ c.chunkIndex }}</strong>（匹配度 {{ Math.round(c.score * 100) }}%）
                <p>{{ c.snippet }}</p>
              </div>
            </div>
            <div v-if="msg.role === 'assistant' && idx > 0 && !streaming" style="margin-top: 8px">
              <el-button size="small" type="warning" plain @click="escalateToTicket(idx)">
                一键转人工工单
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-input-bar">
        <el-input
          v-model="question"
          placeholder="针对已上传文档提问，按回车发送..."
          :disabled="streaming"
          @keyup.enter="handleSend"
        />
        <el-button type="primary" :loading="streaming" @click="handleSend">发送</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.kb-grid { display: grid; grid-template-columns: 340px 1fr; gap: 16px; align-items: start; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.upload-btn { padding: 6px 12px; background: #2563eb; color: #fff; border-radius: 6px; font-size: 13px; cursor: pointer; }
.empty-tip { color: #6b7280; font-size: 13px; text-align: center; padding: 24px 0; }
.doc-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
.doc-title { font-size: 14px; font-weight: 600; color: #111827; word-break: break-all; }
.doc-meta { font-size: 12px; color: #6b7280; margin-top: 2px; }
.chat-box { height: 440px; overflow-y: auto; padding: 12px; background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 12px; }
.msg-row { display: flex; margin-bottom: 12px; }
.msg-user { justify-content: flex-end; }
.msg-ai { justify-content: flex-start; }
.msg-bubble { max-width: 82%; padding: 10px 14px; border-radius: 8px; white-space: pre-wrap; line-height: 1.6; font-size: 14px; }
.msg-user .msg-bubble { background: #2563eb; color: #fff; }
.msg-ai .msg-bubble { background: #fff; color: #111827; border: 1px solid #e5e7eb; }
.citation-box { margin-top: 10px; padding-top: 8px; border-top: 1px dashed #d1d5db; font-size: 12px; color: #4b5563; }
.citation-title { font-weight: 600; margin-bottom: 4px; }
.citation-item { background: #f3f5f8; padding: 6px 8px; border-radius: 6px; margin-top: 6px; }
.citation-item p { margin: 4px 0 0; color: #374151; }
.chat-input-bar { display: flex; gap: 10px; }
@media (max-width: 900px) { .kb-grid { grid-template-columns: 1fr; } }
</style>