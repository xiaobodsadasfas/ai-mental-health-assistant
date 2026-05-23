<template>
  <div class="container">
    <div class="title">
      <div class="back-home">
        <el-icon>
          <Back />
        </el-icon>
        <span>返回首页</span>
      </div>
      <div class="title-text">
        <h2>登录您的账户</h2>
        <p>请输入您的登录信息</p>
      </div>
      <div class="form-container">
        <el-form ref="ruleFormRef" :model="formDate" :rules="rules" label-position="top">
          <el-form-item label="用户名或邮箱" prop="username">
            <el-input v-model="formDate.username" size="large" placeholder="请输入用户名或邮箱"></el-input>
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="formDate.password" size="large" placeholder="请输入密码" type="password"
              show-password></el-input>
          </el-form-item>
          <el-button class="btn" size="large" type="primary" @click="submitForm">登录</el-button>
        </el-form>
        <div class="footer">
          <p>还没有账户？ <router-link to="/auth/register">去注册</router-link></p>

        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/api/admin'


const ruleFormRef = ref(null)

const formDate = reactive({
  username: '',
  password: ''
})
const rules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
})


// 登录提交
const router = useRouter()
const submitForm = () => {
  if (!ruleFormRef.value) return
  ruleFormRef.value.validate((valid) => {
    if (valid) {
      login(formDate).then(data => {
        console.log('登录响应数据:', data)
        if (!data || !data.token) {
          console.error('登录失败: 没有返回token', data)
          return
        }
        localStorage.setItem('token', data.token)
        localStorage.setItem('userInfo', JSON.stringify(data.userInfo || data.userinfo))
        router.push('/back/dashboard')
      }).catch(err => {
        console.error('登录请求异常:', err)
      })
    }
  })
}


</script>


<style scoped>
.container {
  width: 384px;

  .title {
    .back-home {
      margin-bottom: 60px;
    }

    .title-text {
      h2 {
        font-size: 36px;
        margin-bottom: 10px;
        text-align: center;
      }

      p {
        font-size: 18px;
        color: #2d3748;
        text-align: center;
      }
    }
  }

  .form-container {
    margin-top: 30px;

    .btn {
      margin-top: 40px;
      width: 100%;
    }

    .footer {
      margin-top: 30px;
      text-align: center;
    }
  }

}
</style>