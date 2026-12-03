<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getModelSetting, updateModelSetting, type ModelSettingForm } from '@/api/settings'

const loading = ref(false)
const saving = ref(false)

const form = ref<ModelSettingForm>({
  provider: 'mock',
  baseUrl: 'http://127.0.0.1:11434/v1',
  modelName: 'qwen2.5:1.5b',
  apiKey: '',
  temperature: 0.3,
})

onMounted(async () => {
  loading.value = true
  try {
    form.value = await getModelSetting()
  } finally {
    loading.value = false
  }
})

async function handleSave() {
  saving.value = true
  try {
    form.value = await updateModelSetting({ ...form.value })
    ElMessage.success('模型配置已保存并热生效')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <el-card v-loading="loading" shadow="never" style="max-width: 680px">
    <template #header>
      <strong>大模型接口热切换配置（仅管理员可见）</strong>
    </template>

    <el-form :model="form" label-width="120px">
      <el-form-item label="模型来源">
        <el-radio-group v-model="form.provider">
          <el-radio-button value="mock">免 Key 演示模式</el-radio-button>
          <el-radio-button value="ollama">本地 Ollama</el-radio-button>
          <el-radio-button value="openai_compatible">云端 OpenAI 兼容 API</el-radio-button>
        </el-radio-group>
      </el-form-item>

      <el-form-item v-if="form.provider !== 'mock'" label="Base URL">
        <el-input
          v-model="form.baseUrl"
          placeholder="本地 Ollama: http://127.0.0.1:11434/v1 | DeepSeek: https://api.deepseek.com/v1"
        />
      </el-form-item>

      <el-form-item v-if="form.provider !== 'mock'" label="模型名称">
        <el-input v-model="form.modelName" placeholder="例如 qwen2.5:1.5b / deepseek-chat" />
      </el-form-item>

      <el-form-item v-if="form.provider === 'openai_compatible'" label="API Key">
        <el-input v-model="form.apiKey" type="password" show-password placeholder="输入新 Key 可覆盖保存" />
      </el-form-item>

      <el-form-item label="Temperature">
        <el-slider v-model="form.temperature" :min="0" :max="1.5" :step="0.1" show-input />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" :loading="saving" @click="handleSave">保存并热生效</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>