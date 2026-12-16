# env-sys 环境监测系统

环保公众监督 + 网格员核实 + 管理员统筹的环境监测平台。

## 架构

- 1 个 SpringBoot 工程（本工程）
- 3 个 vue 前端：`vue/sup-vue`（公众）、`vue/grid-vue`（网格员）、`vue/admin-vue`（管理员）
- 接口按权限分包：`/common/**`（无需登录）、`/sup/**`、`/grid/**`、`/admin/**`（JWT 拦截器校验）

## 技术栈

SpringBoot 3.5.7 / Java 17 / MyBatisPlus 3.5.7 / MySQL(env-sys-db) / JWT(jjwt) / Vue3 + Vite

## 快速启动

1. MySQL 执行 `db/nep.sql`（建库建表 + 基础数据）
2. 修改 `application.yml` 数据库账号密码
3. 运行 `EnvSysApplication`，默认 8080
4. 前端：`cd vue/xxx-vue && npm install && npm run dev`

## 业务流程

公众监督员注册登录 → 举报污染（选择省市 + 描述 + 预估等级）→ 网格员核实并填写监测数据（so2/co/spm）→ 管理员分配网格员、查看统计报表
