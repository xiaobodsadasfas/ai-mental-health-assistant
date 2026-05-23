import { createRouter, createWebHashHistory } from 'vue-router'
import BackendLayout from '@/components/BackendLayout.vue'
import AuthLayout from '@/components/AuthLayout.vue'
import FrontendLayout from '@/components/FrontendLayout.vue'

// 后台路由配置
const backendRoutes = [
  {
    path: '/back',
    component: BackendLayout,
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard.vue'),
        meta: {
          title: '数据分析',
          icon: 'PieChart'
        }
      },
      {
        path: 'knowledge',
        component: () => import('@/views/knowledge.vue'),
        meta: {
          title: '知识文章',
          icon: 'ChatDotSquare'
        }
      },
      {
        path: 'consultations',
        component: () => import('@/views/consultations.vue'),
        meta: {
          title: '咨询记录',
          icon: 'Message'
        }
      },
      {
        path: 'emotion',
        component: () => import('@/views/emotionAnalysis.vue'),
        meta: {
          title: '情感分析',
          icon: 'User'
        }
      }
    ]
  },
  {
    path: '/auth',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        component: () => import('@/views/Login.vue'),
        meta: {
          title: '登录',
          icon: 'Login'
        }
      },
      {
        path: 'register',
        component: () => import('@/views/Register.vue'),
        meta: {
          title: '注册',
          icon: 'Register'
        }
      }
    ]
  }
]

// 前端路由配置
const frontendRoutes = [
  {
    path: '/',
    component: FrontendLayout,
    children: [
      {
        path: '',
        component: () => import('@/views/home.vue'),

      },
      {
        path: 'consultation',
        component: () => import('@/views/consultation.vue'),

      },
      {
        path: 'emotion-diary',
        component: () => import('@/views/emotionDiary.vue'),

      },
      {
        path: 'knowledge',
        component: () => import('@/views/frontendKnowledge.vue'),

      },
      {
        path: 'knowledge/article/:id',
        component: () => import('@/views/articleDetail.vue'),
        meta: {
          title: '知识文章详情',
          icon: 'ChatDotSquare'
        }
      },
    ]


  }
]





const router = createRouter({
  history: createWebHashHistory(),
  routes: [...backendRoutes, ...frontendRoutes]
})

// 路由前置守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  // 验证用户是否登录
  if (token) {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'))
    // 如果是后台用户
    if (userInfo.userType == 2) {
      if (to.path.startsWith('/back/')) {
        next()
      } else {
        next('/back/dashboard')
      }
    } else if (userInfo.userType == 1) {
      // 如果是前台用户，只能访问前端路由
      if (to.path.startsWith('/back/')) {
        next('/')
      } else {
        next()
      }
    }
  } else {
    if (to.path.startsWith('/auth/')) {
      next()
    } else if (to.path.startsWith('/back/')) {
      next('/auth/login')
    } else {
      next()
    }
  }
})


export default router