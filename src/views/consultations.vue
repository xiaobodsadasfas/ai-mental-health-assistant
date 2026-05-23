<template>
  <div>
    <PageHead title="咨询记录" />
    <el-table :data="tableData" style="width: 100%">
      <el-table-column label="用户" width="150">
        <template #default="scope">
          <div style="display: flex; align-items: center; gap: 8px;">
            <el-avatar :size="36">{{ scope.row.userNickname || '用' }}</el-avatar>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="情绪日志">
        <template #default="scope">
          <div class="session-title"> {{ scope.row.sessionTitle }}</div>
          <div class="session-preview"> {{ scope.row.lastMessageContent }}</div>
        </template>
      </el-table-column>

      <el-table-column prop="messageCount" label="消息数量" width="180" />
      <el-table-column prop="lastMessageTime" label="咨询时间" width="180" />

      <el-table-column label="操作" width="100">
        <template #default="scope">
          <el-button type="primary" text @click="viewSessionDetail(scope.row)">查看详情</el-button>
        </template>
      </el-table-column>

    </el-table>
    <el-pagination style="margin-top: 25px;" :page-size="pagination.size" layout="prev, pager, next"
      :total="pagination.total" @change="handleChange" />

    <el-dialog v-model="showDetailDialog" title="咨询详情" width="70%" :close-on-click-modal="false">
      <div class="session-detail">
        <div class="detail-header">
          <div class="detail-row">
            <div class="detail-label">用户：</div>
            <div class="detail-value"> {{ sessionDetail.userNickname }}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">开始时间：</div>
            <div class="detail-value"> {{ sessionDetail.startTime }}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">消息数：</div>
            <div class="detail-value"> {{ sessionDetail.messageCount }}</div>
          </div>
        </div>

        <div class="message-container">
          <div class="messages-header">
            <h4>对话记录</h4>
          </div>

          <div class="messages-list" v-loading="loadingMessages">
            <div v-for="message in sessionMessages" :key="message.id" class="message-item"
              :class="message.senderType === 1 ? 'user-message' : 'ai-message'">
              <div class="message-header">
                <span class="sender">{{ message.senderType === 1 ? '用户' : 'AI助手' }}</span>
                <span class="time">{{ message.createdAt }}</span>
              </div>

              <div class="message-content">{{ message.content }}</div>

            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button  @click="showDetailDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>


</template>


<script setup>
import { ref, onMounted, reactive } from 'vue'
import PageHead from '@/components/PageHead.vue'
import { getConsultationsPage, getSessionDetail } from '@/api/admin'



const tableData = ref([])

const pagination = reactive({
  currentPage: 1,
  size: 10,
  total: 0,
})

// 分页切换（修复：handleChage → handleChange）
const handleChange = (page) => {
  pagination.currentPage = page
  handleSearch({})
}

const handleSearch = () => {
  getConsultationsPage(pagination).then(res => {
    const { records, total } = res
    tableData.value = records
    pagination.total = total
  })
}

// 详情
const showDetailDialog = ref(false)

onMounted(() => {
  handleSearch({})
})

// 会话详情
const sessionDetail = ref({})
const sessionMessages = ref([])
const loadingMessages = ref(false)



const viewSessionDetail = (row) => {
  loadingMessages.value = true
  showDetailDialog.value = true
  // 获取会话详情
  getSessionDetail(row.id).then(res => {
    sessionMessages.value = res
    loadingMessages.value = false
    
    sessionDetail.value = row
  })
}



</script>

<style lang="scss" scoped>
.session-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.session-preview {
  font-size: 14px;
  color: #606266;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

.session-detail {
  max-height: 70vh;
  overflow-y: auto;

  .detail-header {
    margin-bottom: 20px;
    padding: 16px;
    background: #f8f9fa;
    border-radius: 8px;
    border: 1px solid #e9ecef;
  }

  .detail-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;

    :last-child {
      margin-bottom: 0;
    }

    .detail-label {
      font-weight: 500;
      color: #495057;
      min-width: 80px;
      margin-right: 8px;
    }

    .detail-value {
      color: #333;
    }
  }
}

.messages-container {
  margin-top: 20px;

  .messages-header {
    margin-bottom: 16px;

    h4 {
      margin: 0;
      color: #333;
      font-size: 16px;
      font-weight: 500;
    }
  }
}

:deep(.messages-list) {
  max-height: 400px;
  overflow-y: auto;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  padding: 16px;
  background: #fff;

  .message-item {
    margin-bottom: 12px;
    padding: 12px 16px;
    border-radius: 12px;

    &:last-child {
      margin-bottom: 0;
    }

    &.user-message {
      background: #e6f3ff !important;
      color: #1a5276 !important;
    }

    &.ai-message {
      background: #e8f8f0 !important;
      color: #196f3d !important;
    }
  }
}

:deep(.message-header) {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;

  .sender {
    font-weight: 600;
  }

  .time {
    font-size: 12px;
    color: #999;
  }
}

:deep(.message-content) {
  line-height: 1.7;
  white-space: pre-wrap;
  margin-top: 8px;
  font-size: 14px;
}
</style>