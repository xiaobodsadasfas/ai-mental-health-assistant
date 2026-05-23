<template>
  <el-dialog :title="isEdit ? '编辑文章' : '新增内容'
    " v-model="dialogVisble" width="50%" @close="handleClose">
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
      <el-form-item label="文章标题" prop="title">
        <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable />
      </el-form-item>

      <el-form-item label="文章类型" prop="categoryId">
        <el-select v-model="formData.categoryId" placeholder="请选择分类">
          <el-option v-for="item in props.categories" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="文章摘要" prop="summary">
        <el-input type="textarea" v-model="formData.summary" maxlength="1000" placeholder="请输入文章摘要(可选)" show-word-limit
          :rows="4">
        </el-input>
      </el-form-item>

      <el-form-item label="标签" prop="tags">
        <el-select v-model="formData.tagArray" placeholder="请输入文章标签(可选)" multiple filterable allow-create
          style="width: 100%;" :options="commonTags">
          <el-option v-for="tag in commonTags" :key="tag" :label="tag" :value="tag" />
        </el-select>
      </el-form-item>

      <el-form-item label="封面图片">
        <div class="cover-upload">
          <el-upload class="avatar-uploader" action="#" :before-upload="beforeUpload"
            :http-request="handleUpdateRequest" accept="image/*" :show-file-list="false">
            <div v-if="!imgUrl" class="cover-placeholder">
              <p>点击上传封面图片 </p>
            </div>
            <img v-else :src="imgUrl" alt="封面图片" class="cover-image" />
          </el-upload>

          <div v-if="imgUrl" class="cover-remove">
            <el-button type="danger" size="small" @click="handleRemove">移除封面</el-button>
          </div>
        </div>
      </el-form-item>

      <el-form-item label="文章内容" prop="content">
        <RichTextEditor :placeholder="请输入文章内容" :maxCharCount="5000" @change="handleContentChange"
          @created="handleEditorCreated" minHeight-height="400px" />
      </el-form-item>
    </el-form>

    <!-- 预览区域 -->
    <div v-if="btnPreview">
      <h3>内容预览</h3>
      <div v-html="formData.content"></div>
    </div>

    <!-- 底部操作栏 -->
    <template #footer>
      <el-button @click="btnPreview = !btnPreview">{{ btnPreview ? '隐藏预览' : '预览效果' }}</el-button>
      <el-button @click="handleClose">取消</el-button>
      <el-button @click="handleSubmit()" :loading="loading" type="primary">{{ isEdit ? '更新' : '新增' }}</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadFile, createArticle } from '@/api/admin'
import { fileBaseUrl } from '@/config/index.js'
import RichTextEditor from '@/components/RichTextEditor.vue'




const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  categories: {
    type: Array,
    default: () => []
  },
  article: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisble = computed({
  get() {
    return props.modelValue
  },
  set(val) {
    emit('update:modelValue', val)
  }
})

// 监听编辑数据
watch(() => props.article, (newVal) => {
  if (newVal) {
    nextTick(() => {
      Object.assign(formData, newVal )
    // 使用现有id
    businessId.value = newVal.id
    // 封面图片
    imgUrl.value = fileBaseUrl + newVal.coverImage
  })
}
})

const handleClose = () => {
  // 关闭弹窗时，重置表单数据
  formRef.value.resetFields()
  businessId.value = 'null'
  // 重置图片
  handleRemove()
  emit('update:modelValue', false)
   // 重置标签
   formData.tagArray = []
}

const formData = reactive({
  title: '',
  content: '',
  coverImage: '',
  categoryId: 1,
  summary: '',
  tags: '',
  tagArray: [],
  id: ''
})

const rules = reactive({
  title: [
    { required: true, message: '请输入文章标题', trigger: 'blur' }
    , { max: 200, message: '文章标题最多200个字符', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择文章类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入文章内容', trigger: 'blur' }
    , { max: 5000, message: '文章内容最多5000个字符', trigger: 'blur' }
  ],
})

const commonTags = ['情绪管理', '焦虑', '抑郁', '压力', '睡眠', '冥想', '正念', '放松', '心理健康', '自我成长', '人际关系', '工作压力', '学习方法', '生活技巧']

const isEdit = computed(() => !!props.article?.id)

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt5M = file.size / 1024 / 1024 < 5
  if (!isImage) {
    ElMessage.error('请上传封面图片')
    return false
  }
  if (!isLt5M) {
    ElMessage.error('封面图片大小不能超过5MB')
    return false
  }
  return true
}

const imgUrl = ref('')

const handleRemove = () => {
  imgUrl.value = ''
  formData.coverImage = ''
}

const businessId = ref('null')
const handleUpdateRequest = async ({ file }) => {
  // uuid生成业务ID
  businessId.value = crypto.randomUUID()
  const fileRes = await uploadFile(file, {
    businessId: businessId.value
  })
  console.log('上传封面图片:', fileRes)

  // 拼接完整的文件地址
  imgUrl.value = `${fileBaseUrl}${fileRes.filePath}`
  formData.coverImage = fileRes.filePath
}


// 富文本
const handleContentChange = (data) => {
  formData.content = data.html
}
const editorInstance = ref(null)
const handleEditorCreated = (editor) => {
  editorInstance.value = editor
  // 编辑
  if (formData.content && editor) {
    nextTick(() => {
      editor.setHtml(formData.content)
    })

  }
}

const btnPreview = ref(false)


// 提交表单
const formRef = ref(null)
const loading = ref(false)
const handleSubmit = async () => {
  if (!formRef.value) return
  formRef.value.validate(async (valid, fields) => {
    if (!valid) return

    loading.value = true
    try {
      const submitData = {
        ...formData,
        tags: Array.isArray(formData.tagArray) ? formData.tagArray.join(',') : ''
      }
      delete submitData.tagArray

      console.log('提交数据:', JSON.stringify(submitData, null, 2))

      const res = await createArticle(submitData)
      console.log('创建文章成功:', res)
      loading.value = false
      ElMessage.success('文章保存成功')
      emit('success', res)
      dialogVisble.value = false
    } catch (err) {
      loading.value = false
      console.error('创建文章失败:', err)
    }
  })
}

</script>

<style scoped>
.cover-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 200px;
  height: 120px;
  flex-direction: column;
  color: #8b949e;
  background: #f6f8fa;
}

.cover-image {
  width: 200px;
  height: 120px;
  display: block;
}
</style>
