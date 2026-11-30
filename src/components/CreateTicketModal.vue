<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { TicketPriority } from '@/types/models'

// 定义传给父组件的新建表单数据结构
export interface NewTicketPayload {
  title: string
  customerName: string
  priority: TicketPriority
}

// 1. 接收父组件传下来的开关状态
defineProps<{
  visible: boolean
}>()

// 2. 声明子组件能向上触发的 2 个事件：关闭弹窗、提交新工单
const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: NewTicketPayload): void
}>()

const form = reactive<NewTicketPayload>({
  title: '',
  customerName: '',
  priority: 'medium',
})

const errorMsg = ref('')

function resetForm() {
  form.title = ''
  form.customerName = ''
  form.priority = 'medium'
  errorMsg.value = ''
}

function handleClose() {
  resetForm()
  emit('close')
}

function handleSubmit() {
  if (!form.title.trim() || !form.customerName.trim()) {
    errorMsg.value = '请填写完整的问题标题和客户名称'
    return
  }

  // 把浅拷贝的数据通过 submit 事件传回父组件
  emit('submit', {
    title: form.title.trim(),
    customerName: form.customerName.trim(),
    priority: form.priority,
  })
  resetForm()
}
</script>

<template>
  <!-- 遮罩层：点击空白处触发关闭 -->
  <div v-if="visible" class="modal-mask" @click.self="handleClose">
    <div class="modal-box">
      <h3>新建智能工单</h3>

      <div class="field">
        <label>问题标题 *</label>
        <input v-model="form.title" placeholder="例如：知识库上传 Word 报错" />
      </div>

      <div class="field">
        <label>客户名称 *</label>
        <input v-model="form.customerName" placeholder="例如：周总监" />
      </div>

      <div class="field">
        <label>优先级</label>
        <select v-model="form.priority">
          <option value="low">低</option>
          <option value="medium">中</option>
          <option value="high">高</option>
          <option value="urgent">紧急</option>
        </select>
      </div>

      <p v-if="errorMsg" class="error-text">{{ errorMsg }}</p>

      <div class="actions">
        <button type="button" class="btn-cancel" @click="handleClose">取消</button>
        <button type="button" class="btn-primary" @click="handleSubmit">确认创建</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(17, 24, 39, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-box {
  width: 420px;
  background: #ffffff;
  border-radius: 10px;
  padding: 24px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
}
.modal-box h3 { margin: 0 0 16px; font-size: 18px; }
.field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.field label { font-size: 13px; color: #374151; font-weight: 600; }
.field input, .field select {
  padding: 8px 10px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 14px;
}
.error-text { margin: 0 0 12px; font-size: 13px; color: #dc2626; }
.actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
.btn-cancel { padding: 8px 14px; border: 1px solid #d1d5db; background: #fff; border-radius: 6px; cursor: pointer; }
.btn-primary { padding: 8px 16px; border: none; background: #2563eb; color: #fff; border-radius: 6px; cursor: pointer; }
</style>