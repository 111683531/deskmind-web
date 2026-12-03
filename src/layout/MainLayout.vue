<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { DataAnalysis, Tickets, Document, Setting, Fold, Expand } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isCollapse = ref(false)
const pageTitle = computed(() => (route.meta.title as string) || '控制台')

async function handleLogout() {
  await ElMessageBox.confirm('确认退出当前账号吗？', '提示', {
    type: 'warning',
    confirmButtonText: '退出',
    cancelButtonText: '取消',
  })
  authStore.logout()
  await router.replace('/login')
}
</script>

<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
      <div class="brand">{{ isCollapse ? 'DM' : 'DeskMind' }}</div>
      <el-menu
        :default-active="route.path"
        :collapse="isCollapse"
        router
        background-color="#111827"
        text-color="#d1d5db"
        active-text-color="#60a5fa"
        class="side-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <template #title>数据看板</template>
        </el-menu-item>
        <el-menu-item index="/tickets">
          <el-icon><Tickets /></el-icon>
          <template #title>智能工单</template>
        </el-menu-item>
        <el-menu-item index="/knowledge">
          <el-icon><Document /></el-icon>
          <template #title>企业知识库</template>
        </el-menu-item>
        <el-menu-item v-if="authStore.userInfo?.role === 'admin'" index="/settings">
          <el-icon><Setting /></el-icon>
          <template #title>模型与系统配置</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="layout-header">
        <div class="header-left">
          <el-button text @click="isCollapse = !isCollapse">
            <el-icon :size="18">
              <Expand v-if="isCollapse" />
              <Fold v-else />
            </el-icon>
          </el-button>
          <span class="page-title">{{ pageTitle }}</span>
        </div>

        <div class="header-right">
          <el-tag size="small" type="info">{{ authStore.userInfo?.role || 'staff' }}</el-tag>
          <span class="username">{{ authStore.userInfo?.username }}</span>
          <el-button type="danger" link @click="handleLogout">退出</el-button>
        </div>
      </el-header>

      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout-container {
  min-height: 100vh;
}
.layout-aside {
  background: #111827;
  transition: width 0.2s ease;
}
.brand {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 700;
  font-size: 17px;
  border-bottom: 1px solid #1f2937;
}
.side-menu {
  border-right: none;
}
.layout-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 20px;
}
.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-title {
  font-weight: 600;
  color: #111827;
}
.username {
  font-size: 14px;
  color: #374151;
}
.layout-main {
  background: #f3f5f8;
  padding: 20px;
}
</style>