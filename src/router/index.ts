import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import MainLayout from '@/components/layout/MainLayout.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: MainLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          titleKey: 'nav.dashboard',
          keepAlive: false,
        },
      },
      {
        path: 'projects',
        name: 'Projects',
        component: () => import('@/views/projects/index.vue'),
        meta: {
          titleKey: 'nav.projects',
          keepAlive: false,
        },
      },
      {
        path: 'tasks',
        name: 'Tasks',
        component: () => import('@/views/tasks/index.vue'),
        meta: {
          titleKey: 'nav.tasks',
          keepAlive: false,
        },
      },
      {
        path: 'tasks/:taskId/report',
        name: 'TaskReport',
        component: () => import('@/views/tasks/report.vue'),
        meta: {
          titleKey: 'report.title',
          keepAlive: false,
        },
      },
      {
        path: 'skills',
        name: 'Skills',
        component: () => import('@/views/skills/index.vue'),
        meta: {
          titleKey: 'nav.skills',
          keepAlive: false,
        },
      },
      {
        path: 'rules',
        redirect: '/skills',
      },
      {
        path: 'gate-settings',
        name: 'GateSettings',
        component: () => import('@/views/gate-settings/index.vue'),
        meta: {
          titleKey: 'nav.gateSettings',
          keepAlive: false,
        },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return {
      top: 0,
      left: 0,
    }
  },
})

export default router
