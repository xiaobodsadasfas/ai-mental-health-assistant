<template>
  <div class="knowledge-container">
    <div class="header-section">
      <div class="header-content">
        <el-image :src="iconUrl" style="width: 60px; height: 60px;"></el-image>
        <h1>知识库</h1>
      </div>
    </div>
    <div class="content">
      <!-- 左侧菜单 -->
      <div class="recommend-section">
        <div class="title">推荐阅读</div>
        <div class="recommend-list">
          <div class="recommend-item" v-for="item in recommendList" :key="item.id" @click="goToArticle(item.id)">
            <h4>{{ item.title }}</h4>
            <p class="read-count">
              <el-icon>
                <Histogram />
              </el-icon>
              <!-- 阅读量 -->
              {{ item.readCount }}
            </p>

          </div>
        </div>
      </div>
      <!-- 右侧文章列表 -->
      <div class="article-list">
        <div v-for="item in articleList" :key="item.id" class="article-item" @click="goToArticle(item.id)">
          <el-image :src="getImage(item.coverImage)"
            style="width: 240px; height: 150px; border-radius: 8px;"></el-image>
          <div class="info">
            <div class="title-row">
              <h3 class="title">{{ item.title }}</h3>
              <el-tag type="primary">{{ item.categoryName }}</el-tag>
            </div>
            <div class="meta-row">
              <span><el-icon>
                  <Avatar />
                </el-icon> {{ item.authorName }}</span>
              <span><el-icon>
                  <List />
                </el-icon> {{ dayjs(item.updateAt).format('YYYY-MM-DD HH:mm:ss') }}</span>
            </div>
            <div class="meta-row">
              <span><el-icon>
                  <Platform />
                </el-icon> 观看人数：{{ item.readCount }}</span>
            </div>
          </div>
        </div>
      </div>
     
    </div>
     <div class="pagination-wrapper">
        <el-pagination style="margin-top: 25px;" :page-size="pagination.size" layout="prev, pager, next"
          :total="pagination.total" @change="handleChange" />
          <ArticleDialog v-model:modelValue="dialogVisible" :article="currentArticle" :categories="categories"
      @success="handleSuccess" />

      </div>
  </div>

</template>




<script setup>
import { ref, onMounted, reactive } from 'vue'
import { getKnowledgeList, getCategoryTree } from '@/api/frontend'
import { Histogram } from '@element-plus/icons-vue'
import { fileBaseUrl } from '@/config/index.js'
import { Avatar, List, } from '@element-plus/icons-vue'
import dayjs from 'dayjs'

const iconUrl = new URL('@/assets/images/book.png', import.meta.url).href

const recommendList = ref([])
const articleList = ref([])
const categoryMap = reactive({})

const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0
})

const getPageList = () => {
  const params = {
    sortField: 'publishedAt',
    sortDirection: 'desc',
    ...pagination
  }
  getKnowledgeList(params).then(res => {
    articleList.value = res.records || []
    pagination.total = res.total || 0
  }).catch(() => {
    articleList.value = []
  })
}

const getImage = (url) => {
  if (!url) return 'https://file.itndedu.com/psychology_ai.png'
  if (url.startsWith('http')) return url
  return fileBaseUrl + url
}

const handleChange = (page) => {
  pagination.pageNum = page
  getPageList()
}

// 跳转详情界面
const goToArticle = (id) => {
  window.open(`/knowledge/${id}`)
}



onMounted(async () => {
  try {
    const categories = await getCategoryTree()
    if (Array.isArray(categories)) {
      categories.forEach(item => { categoryMap[item.id] = item.categoryName })
    }
  } catch { }

  const params = {
    sortField: 'readCount',
    sortDirection: 'desc',
    pageNum: 1,
    pageSize: 5
  }
  getKnowledgeList(params).then(res => {
    recommendList.value = res.records || []
  }).catch(() => {
    recommendList.value = []
  })

  getPageList()
})



</script>



<style lang="scss" scoped>
.knowledge-container {
  background: linear-gradient(135deg, #fafbfc 0%, #f7f9fc 50%, #f2f6fa 100%);

  .flex-box {
    display: flex;
    align-items: center;

    span {
      margin-left: 10px;
    }
  }

  .header-section {
    background: linear-gradient(135deg, #f59e0b 0%, #8b5cf6 100%);
    color: white;
    padding: 48px;

    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  .content {
    display: flex;
    gap: 20px;
    margin: 0 auto;
    width: 1200px;
    padding: 20px;

    .recommend-section {
      width: 280px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      padding: 15px;
      height: 400px;

      .section-title {
        font-size: 12;
        font-weight: 600;
        color: #374151;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        gap: 5px;
      }

      .recommend-list {
        display: flex;
        flex-direction: column;
        gap: 1rem;

        .recommend-item {
          border-left: 4px solid #f59e0b;
          padding-left: 10px;
          cursor: pointer;

          .read-count {
            margin-top: 15px;
            font-size: 12px;
            color: #6b7280;
            display: flex;
            align-items: center;
            gap: 10px;
          }
        }
      }
    }

    .article-list {
      flex: 1;

      .article-item {
        background: white;
        border-radius: 12px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
        padding: 15px;
        margin-bottom: 20px;
        display: flex;
        gap: 16px;

        .info {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;

          .title-row {
            display: flex;
            align-items: center;
            gap: 10px;

            .title {
              font-size: 16px;
              font-weight: 600;
              color: #1f2937;
              margin: 0;
              line-height: 1.4;
            }
          }

          .meta-row {
            display: flex;
            gap: 20px;
            font-size: 13px;
            color: #9ca3af;
            align-items: center;
            margin-top: 8px;

            span {
              display: flex;
              align-items: center;
              gap: 4px;
            }
          }
        }
      }
    }
  }

  .pagination-wrapper {
    display: flex;
    justify-content: center;
    padding-bottom: 30px;
  }
}
</style>
