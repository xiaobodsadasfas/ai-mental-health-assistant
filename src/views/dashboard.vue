<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar users">
              <img style="width: 40px; height: 40px;" :src="iconUrl1" alt="" />
            </div>
            <div class="info">
              <div class="title">总用户数</div>
              <div class="number">{{ aiData.systemOverview.totalUsers }}</div>
              <div class="subtitle-title">活跃用户数{{ aiData.systemOverview.activeUsers }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar like">
              <img style="width: 40px; height: 40px;" :src="iconUrl2" alt="" />
            </div>
            <div class="info">
              <div class="title">情绪日志</div>
              <div class="number">{{ aiData.systemOverview.totalDiaries }}</div>
              <div class="subtitle-title">今日新增{{ aiData.systemOverview.todayNewDiaries }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar comments">
              <img style="width: 40px; height: 40px;" :src="iconUrl3" alt="" />
            </div>
            <div class="info">
              <div class="title">咨询会话</div>
              <div class="number">{{ aiData.systemOverview.totalSessions }}</div>
              <div class="subtitle-title">今日新增{{ aiData.systemOverview.todayNewSessions }}</div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="6">
        <el-card v-if="aiData.systemOverview">
          <div class="card-content">
            <div class="avatar smile">
              <img style="width: 40px; height: 40px;" :src="iconUrl4" alt="" />
            </div>
            <div class="info">
              <div class="title">平均情绪</div>
              <div class="number">{{ aiData.systemOverview.avgMoodScore }}/10</div>
              <div class="subtitle-title">情绪健康指数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row style="margin-top: 20px;" :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">情绪趋势分析</div>
          </template>
          <div class="chart-content">
            <div ref="emotionChartRef" style="height: 300px; width: 100%;"></div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card style="width: 100%;">
          <template #header>
            <div class="card-header">咨询会话统计</div>
          </template>
          <div v-if="aiData.consultationStats" class="consultation-stats">
            <div class="stat-item">
              <div class="stat-label">总会话数</div>
              <div class="stat-value">{{ aiData.consultationStats?.totalSessions || '-' }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">平均时长</div>
              <div class="stat-value">{{ aiData.consultationStats?.avgDurationMinutes || '-' }} 分钟</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">活跃用户</div>
              <div class="stat-value">{{ aiData.systemOverview?.activeUsers || '-' }}</div>
            </div>
          </div>
          <div ref="consultationChartRef" style="height: 260px; width: 100%;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row style="margin-top: 20px;" :gutter="20">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">用户活跃度趋势</div>
          </template>
          <div class="chart-content">
            <div ref="userActiveChartRef" style="height: 300px; width: 100%;"></div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { getAnalyticsOverview } from '@/api/admin'
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'

const iconUrl1 = new URL('@/assets/images/users.png', import.meta.url).href
const iconUrl2 = new URL('@/assets/images/like.png', import.meta.url).href
const iconUrl3 = new URL('@/assets/images/comments.png', import.meta.url).href
const iconUrl4 = new URL('@/assets/images/smile.png', import.meta.url).href

const aiData = ref({})

let emotionChart = null
const emotionChartRef = ref(null)

let consultationChart = null
const consultationChartRef = ref(null)

const userActiveChartRef = ref(null)
let userActiveChart = null

const initCharts = () => {
  initEmotionChart()
  initConsultationChart()
  initUserActiveChart()
}

const initEmotionChart = () => {
  if (!emotionChartRef.value) return
  if (emotionChart) emotionChart.dispose()
  emotionChart = echarts.init(emotionChartRef.value)

  // 安全获取
  const TrendData = aiData.value.emotionTrend || []

  const option = {
    title: {
      text: '情绪趋势分析',
      textStyle: { fontSize: 16, color: '#2d3436', fontWeight: 600 },
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'axis',
      borderColor: '#fab1a0',
      borderWidth: 1,
      textStyle: { color: '#2d3436' }
    },
    legend: {
      data: ['平均情绪评分', '记录数量'],
      top: 40
    },
    grid: {
      top: 80,
      bottom: '3%',
      left: '3%',
      right: '4%'
    },
    xAxis: {
      type: 'category',
      data: TrendData.map(item => item.date),
      axisLine: { lineStyle: { color: '#2d3436' } }
    },
    yAxis: [
      { type: 'value', name: '情绪评分', position: 'left', axisLine: { lineStyle: { color: '#2d3436' } } },
      { type: 'value', name: '记录数量', position: 'right', axisLine: { lineStyle: { color: '#2d3436' } } }
    ],
    series: [
      {
        name: '平均情绪评分',
        type: 'line',
        data: TrendData.map(item => item.avgMoodScore),
        smooth: true,
        lineStyle: { color: '#faebaf', width: 3 },
        itemStyle: { color: '#faebaf' }
      },
      {
        name: '记录数量',
        type: 'line',
        data: TrendData.map(item => item.recordCount),
        smooth: true,
        lineStyle: { color: '#eeb5a3', width: 3 },
        itemStyle: { color: '#fab1a0' }
      }
    ]
  }
  emotionChart.setOption(option)
}

const initConsultationChart = () => {
  if (!consultationChartRef.value) return
  if (consultationChart) consultationChart.dispose()
  consultationChart = echarts.init(consultationChartRef.value)

  // 安全获取
  const dailyTrend = (aiData.value.consultationStats || {}).dailyTrend || []

  const option = {
    title: {
      text: '咨询活动统计',
      textStyle: { fontSize: 16, fontWeight: 600, color: '#2d3436' },
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#fab1a0',
      borderWidth: 1,
      textStyle: { color: '#2d3436' }
    },
    legend: { data: ['会话数量', '参与用户数'], top: 40, textStyle: { color: '#636e72' } },
    grid: { left: '3%', right: '4%', bottom: '3%', top: 80, containLabel: true },
    xAxis: {
      type: 'category',
      data: dailyTrend.map(item => item.date),
      axisLine: { lineStyle: { color: 'rgba(244, 162, 97, 0.3)' } },
      axisLabel: { color: '#636e72' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#636e72' },
      axisLine: { lineStyle: { color: 'rgba(244, 162, 97, 0.3)' } },
      splitLine: { lineStyle: { color: 'rgba(244, 162, 97, 0.1)' } }
    },
    series: [
      {
        name: '会话数量',
        type: 'bar',
        data: dailyTrend.map(item => item.sessionCount),
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: '#74b9ff' }, { offset: 1, color: '#0984e3' }]
          }
        },
        barWidth: '40%'
      },
      {
        name: '参与用户数',
        type: 'bar',
        data: dailyTrend.map(item => item.userCount),
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: '#fdcb6e' }, { offset: 1, color: '#f39c12' }]
          }
        },
        barWidth: '40%'
      }
    ]
  }
  consultationChart.setOption(option)
}

const initUserActiveChart = () => {
  if (!userActiveChartRef.value) return
  if (userActiveChart) userActiveChart.dispose()
  userActiveChart = echarts.init(userActiveChartRef.value)

  // 这里是报错点，加了安全兜底
  const userActiveData = aiData.value.userActivity || []

  const option = {
    title: {
      text: '用户活跃度趋势',
      textStyle: { fontSize: 16, fontWeight: 600, color: '#2d3436' },
      left: 'center',
      top: 10
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#fab1a0',
      borderWidth: 1,
      textStyle: { color: '#2d3436' }
    },
    legend: {
      data: ['活跃用户', '新增用户', '日记用户', '咨询用户'],
      top: 40,
      textStyle: { color: '#636e72' }
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: 80, containLabel: true },
    xAxis: {
      type: 'category',
      data: userActiveData.map(item => item.date),
      axisLine: { lineStyle: { color: 'rgba(244, 162, 97, 0.3)' } },
      axisLabel: { color: '#636e72' }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: '#636e72' },
      axisLine: { lineStyle: { color: 'rgba(244, 162, 97, 0.3)' } },
      splitLine: { lineStyle: { color: 'rgba(244, 162, 97, 0.1)' } }
    },
    series: [
      {
        name: '活跃用户',
        type: 'line',
        data: userActiveData.map(item => item.activeUsers),
        smooth: true,
        lineStyle: { width: 3, color: '#a29bfe' },
        itemStyle: { color: '#a29bfe' },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: 'rgba(162, 155, 254, 0.4)' }, { offset: 1, color: 'rgba(162, 155, 254, 0.1)' }]
          }
        }
      },
      {
        name: '新增用户',
        type: 'line',
        data: userActiveData.map(item => item.newUsers),
        smooth: true,
        lineStyle: { width: 3, color: '#fdcb6e' },
        itemStyle: { color: '#fdcb6e' }
      },
      {
        name: '日记用户',
        type: 'line',
        data: userActiveData.map(item => item.diaryUsers),
        smooth: true,
        lineStyle: { width: 3, color: '#00b894' },
        itemStyle: { color: '#00b894' }
      },
      {
        name: '咨询用户',
        type: 'line',
        data: userActiveData.map(item => item.consultationUsers),
        smooth: true,
        lineStyle: { width: 3, color: '#fab1a0' },
        itemStyle: { color: '#fab1a0' }
      }
    ]
  }
  userActiveChart.setOption(option)
}

onMounted(() => {
  getAnalyticsOverview().then(res => {
    aiData.value = res
    initCharts()
  })
})
</script>

<style lang="scss" scoped>
.dashboard-container {
  .card-header {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }

  .card-content {
    display: flex;
    align-items: center;

    .avatar {
      margin-right: 12px;
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;

      &.users {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      &.like {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }

      &.comments {
        background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      }

      &.smile {
        background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
      }
    }

    .info {
      .title {
        font-size: 14px;
        color: #7f8c8d;
        margin-bottom: 4px;
      }

      .number {
        font-size: 24px;
        font-weight: 700;
        color: #2c3e50;
        margin-bottom: 4px;
      }

      .subtitle-title {
        font-size: 12px;
        color: #95a5a6;
      }
    }
  }

  .chart-content {
    padding: 20px;
    min-height: 300px;
    position: relative;

    canvas {
      width: 100% !important;
      height: 100% !important;
    }
  }

  .consultation-stats {
    display: flex;
    justify-content: space-around;
    padding: 16px 0;

    .stat-item {
      text-align: center;

      .stat-label {
        font-size: 13px;
        color: #909399;
        margin-bottom: 6px;
      }

      .stat-value {
        font-size: 22px;
        font-weight: 700;
        color: #303133;
      }
    }
  }
}
</style>