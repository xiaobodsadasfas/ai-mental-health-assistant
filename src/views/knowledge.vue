<template>
  <div>
    <PageHead title="知识文章">
      <template #buttons>
        <el-button @click="handleEdit({})" type="primary">新增知识文章</el-button>
      </template>
    </PageHead>
    <TableSearch :formItem="formItem" @search="handleSearch" />

    <!-- 表格修复 -->
    <el-table :data="tableData" style="width: 100%; margin-top: 25px;">
      <el-table-column width="400" label="文章标题" fixed="left">
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <el-icon>
              <Timer />
            </el-icon>
            <span>{{ scope.row.title }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="分类" width="200">
        <template #default="scope">
          <div style="display: flex; align-items: center;">
            <el-icon>
              <Timer />
            </el-icon>
            <span>{{ categoryMap[scope.row.categoryId] || '未分类' }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column prop="authorName" label="作者" width="150" />

      <el-table-column prop="readCount" label="阅读量" width="150" />

      <el-table-column prop="updatedAt" label="更新时间" width="150" />

      <el-table-column label="操作" width="280" fixed="right">
        <template #default="scope">
          <el-button @click="handleEdit(scope.row)" text type="primary">编辑</el-button>
          <el-button v-if="scope.row.status !== 1" link type="success" @click="handlePublish(scope.row)">发布</el-button>
          <el-button v-else link type="warning" @click="handleUnpublish(scope.row)">下线</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 修复：@chage → @change -->
    <el-pagination style="margin-top: 25px;" :page-size="pagination.size" layout="prev, pager, next"
      :total="pagination.total" @change="handleChange" />
    <ArticleDialog v-model:modelValue="dialogVisible" :article="currentArticle" :categories="categories"
      @success="handleSuccess" />
  </div>
</template>

<script setup>
import PageHead from '@/components/PageHead.vue'
import TableSearch from '@/components/TableSearch.vue'
import { CategoryTree, acticlePage, getArticleDetail, changeArticleStatus, deleteArticle } from '@/api/admin'
import { onMounted, reactive, ref } from 'vue'
// 修复：只引入一次
import { ElMessage, ElMessageBox } from 'element-plus'
import { Timer } from '@element-plus/icons-vue'
import ArticleDialog from '@/components/ArticleDialog.vue'

const formItem = [
  { comp: 'input', prop: 'title', label: '文章标题', placeholder: '请输入文章标题' },
  {
    comp: 'select',
    prop: 'categoryId',
    label: '文章类型',
    placeholder: '请选择分类',
    options: []
  },
  {
    comp: 'select',
    prop: 'status',
    label: '状态',
    placeholder: '请选择状态',
    options: [
      { label: '已发布', value: 1 },
      { label: '草稿', value: 0 },
      { label: '下线', value: 2 }
    ]
  }
]

// 分页
const pagination = reactive({
  pageNum: 1,
  size: 10,
  total: 0,
})

// 表格数据
const tableData = ref([])

// 新增和编辑
const dialogVisible = ref(false)

const currentArticle = ref(null)
const handleEdit = (row) => {
  if (!row.id) {
    // 新增文章
    dialogVisible.value = true
    currentArticle.value = {}
  } else {
    // 编辑文章
    getArticleDetail(row.id).then(res => {
      currentArticle.value = res
      dialogVisible.value = true
    })
  }
}

// 新增和编辑成功后刷新表格
const handleSuccess = (newArticle) => {
  if (newArticle) {
    tableData.value.unshift(newArticle)
    pagination.total += 1
  } else {
    handleSearch({})
  }
}

// 查询方法
const handleSearch = async (formData) => {
  try {
    const params = { ...formData, ...pagination }
    const res = await acticlePage({ params })
    console.log('文章列表:', res)
    tableData.value = res.records || []
    pagination.total = res.total || 0
  } catch (err) {
    console.error('查询失败', err)
  }
}

const handlePublish = (row) => {
  ElMessageBox.confirm(`确认发布文章${row.title}吗?`, '确认', {
    confirmButtonText: '确定发布',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    changeArticleStatus(row.id, { status: 1 }).then(res => {
      ElMessage.success(`发布文章: ${row.title}`)
      handleSearch({})
    })
  })
}
const handleUnpublish = (row) => {
  ElMessageBox.confirm(`确认下线文章${row.title}吗?`, '确认', {
    confirmButtonText: '确定下线',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    changeArticleStatus(row.id, { status: 2 }).then(res => {
      ElMessage.success(`下线文章: ${row.title}`)
      handleSearch({})
    }).catch(err => {
      console.error('下线失败:', err)
    })
  })
}
const handleDelete = (row) => {
  ElMessageBox.confirm(`确认删除文章${row.title}吗?`, '确认', {
    confirmButtonText: '确定删除',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(() => {
    deleteArticle(row.id).then(res => {
      ElMessage.success(`删除文章: ${row.title}`)
      handleSearch({})
    })
  })
}

// 分页切换（修复：handleChage → handleChange）
const handleChange = (page) => {
  pagination.pageNum = page
  handleSearch({})
}

// 分类相关（修复：catagory → category）
const categoryMap = reactive({})
const categories = ref([])

onMounted(async () => {
  try {
    const res = await CategoryTree()
    const data = Array.isArray(res) ? res : []
    data.forEach(item => {
      categoryMap[item.id] = item.categoryName
    })
    categories.value = data.map(item => ({
      label: item.categoryName,
      value: item.id
    }))
    formItem[1].options = categories.value
  } catch (err) {
    console.error('分类接口异常', err)
  }

  await handleSearch({})
})
</script>