# 管理后台前端

这是一个使用 Vue 3、TypeScript、Vite、Pinia 和 Element Plus 开发的多站点管理后台。

## 目录说明

- `src/api`：后端接口、请求参数和响应类型。
- `src/components`：可在多个页面复用的公共组件。
- `src/views`：路由对应的业务管理页面。
- `src/store`：跨组件共享的 Pinia 状态。
- `src/router`：页面路由和登录拦截。
- `src/styles`：全局样式和主题变量。

## 常用命令

```bash
npm install
npm run dev
npm run build
```

`npm run dev` 启动本地开发服务器，`npm run build` 生成生产文件到 `dist`。

## 维护原则

业务接口统一放在 `src/api`，页面不要直接创建 Axios 实例。跨页面状态放在 Pinia；只在单个页面使用的状态留在页面内部。新增页面时需要同时配置路由和菜单，并确保菜单 `path` 与路由地址一致。
