<template>
  <div
    class="theme-looks"
    :class="{ 'is-visible': visible }"
    :data-mode="isDark ? 'dark' : 'light'"
    :aria-hidden="!visible"
  >
    <div
      v-for="appearance in appearances"
      :key="appearance.id"
      class="theme-appearance"
      :class="`theme-appearance--${appearance.id}`"
      :aria-label="appearance.label"
    >
      <div class="application-preview">
        <aside class="app-sidebar">
          <div class="app-brand">
            <span class="brand-symbol"><i /><i /><i /></span><strong>BookStore</strong>
          </div>
          <div class="app-navigation">
            <div class="nav-item">
              <i class="bi bi-house-door" /><span>{{ t.home }}</span>
            </div>
            <div class="nav-item">
              <i class="bi bi-book" /><span>{{ t.books }}</span>
            </div>
            <div class="nav-section">
              <i class="bi bi-gear" /><span>{{ t.administration }}</span
              ><i class="bi bi-chevron-down" />
            </div>
            <div class="nav-item nav-item--child">
              <i class="bi bi-person-badge" /><span>{{ t.identity }}</span>
            </div>
            <div class="nav-item nav-item--nested">
              <span>{{ t.roles }}</span>
            </div>
            <div class="nav-item nav-item--nested is-selected">
              <i class="bi bi-people" /><span>{{ t.users }}</span>
            </div>
            <div class="nav-item">
              <i class="bi bi-buildings" /><span>{{ t.tenants }}</span>
            </div>
            <div class="nav-item">
              <i class="bi bi-sliders" /><span>{{ t.settings }}</span>
            </div>
          </div>
          <div class="sidebar-profile">
            <span class="avatar">A</span
            ><span
              ><b>admin</b><small>{{ t.administrator }}</small></span
            ><i class="bi bi-three-dots" />
          </div>
        </aside>
        <header class="app-header">
          <div class="header-brand">
            <span class="brand-symbol"><i /><i /><i /></span><strong>BookStore</strong>
          </div>
          <i class="header-menu bi bi-list" />
          <nav class="top-navigation">
            <span>{{ t.books }}</span
            ><span class="is-selected">{{ t.users }}</span
            ><span>{{ t.roles }}</span
            ><span>{{ t.settings }}</span>
          </nav>
          <div class="header-tools">
            <i class="bi" :class="isDark ? 'bi-sun' : 'bi-moon'" /><i
              class="bi bi-translate"
            /><span>EN</span><span class="avatar">A</span><b>admin</b>
          </div>
        </header>
        <div class="app-main">
          <div class="app-breadcrumbs">
            <span>{{ t.administration }}</span
            ><i class="bi bi-chevron-right" /><span>{{ t.identity }}</span
            ><i class="bi bi-chevron-right" /><b>{{ t.users }}</b>
          </div>
          <div class="app-title">
            <h4>{{ t.users }}</h4>
            <span class="new-user"><i class="bi bi-plus" />{{ t.newUser }}</span>
          </div>
          <div class="users-card">
            <div class="search-toolbar">
              <span class="search-input"><i class="bi bi-search" />{{ t.search }}</span
              ><span class="filter-control"><i class="bi bi-funnel" />{{ t.filter }}</span>
            </div>
            <table class="users-table">
              <thead>
                <tr>
                  <th>{{ t.actions }}</th>
                  <th>{{ t.userName }}</th>
                  <th>{{ t.email }}</th>
                  <th>{{ t.status }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.name">
                  <td>
                    <span class="row-actions">{{ t.actions }}<i class="bi bi-chevron-down" /></span>
                  </td>
                  <td class="user-name">{{ user.name }}</td>
                  <td class="user-email">{{ user.email }}</td>
                  <td>
                    <span class="status-active"><i />{{ t.active }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
            <div class="table-footer">
              <span>{{ t.entries }}</span>
              <div class="pagination">
                <span><i class="bi bi-chevron-left" /></span><b>1</b
                ><span><i class="bi bi-chevron-right" /></span
                ><span class="page-size">10<i class="bi bi-chevron-down" /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

defineProps<{ visible: boolean }>();
const { isDark, lang } = useData();
const chinese = computed(() => lang.value.startsWith('zh'));
const t = computed(() =>
  chinese.value
    ? {
        home: '首页',
        books: '图书',
        administration: '管理',
        identity: '身份管理',
        roles: '角色',
        users: '用户',
        tenants: '租户管理',
        settings: '设置',
        administrator: '管理员',
        newUser: '新建用户',
        search: '搜索用户',
        filter: '筛选',
        actions: '操作',
        userName: '用户名',
        email: '邮箱地址',
        status: '状态',
        active: '启用',
        entries: '显示 1 至 4 条，共 4 条',
        sidebar: '紫色侧栏用户管理界面',
        top: '青色顶栏用户管理界面',
        compact: '紧凑导航用户管理界面',
      }
    : {
        home: 'Home',
        books: 'Books',
        administration: 'Administration',
        identity: 'Identity management',
        roles: 'Roles',
        users: 'Users',
        tenants: 'Tenants',
        settings: 'Settings',
        administrator: 'Administrator',
        newUser: 'New user',
        search: 'Search users',
        filter: 'Filter',
        actions: 'Actions',
        userName: 'User name',
        email: 'Email address',
        status: 'Status',
        active: 'Active',
        entries: 'Showing 1 to 4 of 4 entries',
        sidebar: 'User management with violet sidebar navigation',
        top: 'User management with teal top navigation',
        compact: 'User management with compact navigation',
      },
);
const appearances = computed(() => [
  { id: 'sidebar', label: t.value.sidebar },
  { id: 'top', label: t.value.top },
  { id: 'compact', label: t.value.compact },
]);
const users = [
  { name: 'alex.morgan', email: 'alex.morgan@example.test' },
  { name: 'maya.chen', email: 'maya.chen@example.test' },
  { name: 'reader', email: 'reader@example.test' },
  { name: 'admin', email: 'admin@abp.io' },
];
</script>

<style scoped>
.theme-looks {
  --app-surface: #fff;
  --app-background: #f5f6fb;
  --app-border: #e3e7f0;
  --app-ink: #26324a;
  --app-muted: #738099;
  --app-nav: #fff;
  --app-soft: #f8f9fc;
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.theme-looks[data-mode='dark'] {
  --app-surface: #1c2738;
  --app-background: #111b2a;
  --app-border: #344257;
  --app-ink: #e5eaf5;
  --app-muted: #a8b5ca;
  --app-nav: #1b2636;
  --app-soft: #222f43;
}
.theme-appearance {
  --accent: #6953d1;
  --accent-soft: #efebfc;
  position: absolute;
  top: 50%;
  left: 50%;
  width: 64%;
  aspect-ratio: 560 / 440;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--app-border) 80%, #9ca7bb);
  border-radius: 9px;
  opacity: 0;
  transform: translate(-50%, -44%) scale(0.82);
  box-shadow:
    0 18px 35px #1223402e,
    0 3px 7px #13233a0a;
  container-type: inline-size;
  transition:
    left 0.85s cubic-bezier(0.2, 0.7, 0.2, 1),
    transform 0.85s cubic-bezier(0.2, 0.7, 0.2, 1),
    opacity 0.5s;
}
.application-preview {
  --u: calc(100cqw / 560);
  display: grid;
  grid-template-columns: calc(var(--u) * 118) 1fr;
  grid-template-rows: calc(var(--u) * 44) 1fr;
  width: 100%;
  height: 100%;
  color: var(--app-ink);
  background: var(--app-background);
  font:
    calc(var(--u) * 13)/1.4 -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    sans-serif;
  text-align: left;
}
.application-preview :is(div, span, i, b, small, aside, header, main, nav, table, th, td, h4) {
  box-sizing: border-box;
}
.app-sidebar {
  grid-column: 1;
  grid-row: 1 / span 2;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-right: 1px solid var(--app-border);
  background: var(--app-nav);
}
.app-brand {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 9);
  height: calc(var(--u) * 58);
  padding: 0 calc(var(--u) * 13);
}
.brand-symbol {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: calc(var(--u) * 3);
  flex-shrink: 0;
  width: calc(var(--u) * 24);
  height: calc(var(--u) * 24);
  padding: calc(var(--u) * 5);
  border-radius: calc(var(--u) * 7);
  background: var(--accent);
}
.brand-symbol > i {
  background: #fff;
  border-radius: calc(var(--u) * 1);
}
.brand-symbol > i:first-child {
  grid-row: span 2;
}
.app-brand strong,
.header-brand strong {
  font-size: calc(var(--u) * 16);
  letter-spacing: calc(var(--u) * -0.7);
}
.app-navigation {
  padding: calc(var(--u) * 9) calc(var(--u) * 9);
}
.nav-item,
.nav-section {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 8);
  min-height: calc(var(--u) * 34);
  margin-bottom: calc(var(--u) * 4);
  padding: calc(var(--u) * 7);
  color: var(--app-muted);
  border-radius: calc(var(--u) * 6);
  font-size: calc(var(--u) * 11);
}
.nav-item > i,
.nav-section > i {
  flex-shrink: 0;
  font-size: calc(var(--u) * 13);
}
.nav-section {
  margin-top: calc(var(--u) * 8);
  font-weight: 600;
}
.nav-section > i:last-child {
  margin-left: auto;
  font-size: calc(var(--u) * 8);
}
.nav-item--child {
  padding-left: calc(var(--u) * 14);
}
.nav-item--nested {
  margin-left: calc(var(--u) * 17);
  padding-left: calc(var(--u) * 13);
}
.nav-item.is-selected {
  color: var(--accent);
  background: var(--accent-soft);
  font-weight: 650;
}
.sidebar-profile {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 7);
  margin-top: auto;
  padding: calc(var(--u) * 13);
  border-top: 1px solid var(--app-border);
}
.sidebar-profile > span:not(.avatar) {
  display: grid;
  gap: calc(var(--u) * 2);
}
.sidebar-profile b {
  font-size: calc(var(--u) * 10);
}
.sidebar-profile small {
  color: var(--app-muted);
  font-size: calc(var(--u) * 8);
}
.sidebar-profile > i {
  margin-left: auto;
  color: var(--app-muted);
}
.avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: calc(var(--u) * 23);
  height: calc(var(--u) * 23);
  border-radius: 50%;
  color: var(--accent);
  background: var(--accent-soft);
  font-size: calc(var(--u) * 10);
  font-weight: 700;
}
.app-header {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--u) * 15);
  padding: 0 calc(var(--u) * 20);
  border-bottom: 1px solid var(--app-border);
  background: var(--app-surface);
}
.header-menu {
  color: var(--app-muted);
  font-size: calc(var(--u) * 17);
}
.header-brand,
.top-navigation {
  display: none;
}
.header-tools {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 11);
  margin-left: auto;
  color: var(--app-muted);
  font-size: calc(var(--u) * 10);
}
.header-tools > i {
  font-size: calc(var(--u) * 13);
}
.header-tools b {
  color: var(--app-ink);
  font-weight: 600;
}
.app-main {
  grid-column: 2;
  grid-row: 2;
  min-width: 0;
  min-height: 0;
  padding: calc(var(--u) * 16);
}
.app-breadcrumbs {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 7);
  height: calc(var(--u) * 16);
  color: var(--app-muted);
  font-size: calc(var(--u) * 11);
  white-space: nowrap;
}
.app-breadcrumbs > i {
  font-size: calc(var(--u) * 7);
}
.app-breadcrumbs b {
  color: var(--app-ink);
  font-weight: 600;
}
.app-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--u) * 10);
  margin: calc(var(--u) * 10) 0 calc(var(--u) * 13);
}
.app-title h4 {
  margin: 0;
  color: var(--app-ink);
  font-size: calc(var(--u) * 25);
  line-height: 1.15;
  font-weight: 730;
  letter-spacing: calc(var(--u) * -0.7);
}
.new-user {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 4);
  padding: calc(var(--u) * 8) calc(var(--u) * 10);
  border-radius: calc(var(--u) * 6);
  background: var(--accent);
  color: #fff;
  font-size: calc(var(--u) * 10);
  font-weight: 600;
}
.new-user > i {
  font-size: calc(var(--u) * 12);
}
.users-card {
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: calc(var(--u) * 10);
  background: var(--app-surface);
  box-shadow: 0 calc(var(--u) * 3) calc(var(--u) * 12) #17284205;
}
.search-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--u) * 8);
  padding: calc(var(--u) * 13);
}
.search-input {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 8);
  width: 64%;
  height: calc(var(--u) * 31);
  padding: 0 calc(var(--u) * 9);
  color: var(--app-muted);
  border: 1px solid var(--app-border);
  border-radius: calc(var(--u) * 5);
  font-size: calc(var(--u) * 11);
}
.search-input > i {
  font-size: calc(var(--u) * 11);
}
.filter-control {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 5);
  padding: calc(var(--u) * 6) calc(var(--u) * 8);
  color: var(--app-muted);
  border: 1px solid var(--app-border);
  border-radius: calc(var(--u) * 5);
  font-size: calc(var(--u) * 10);
}
.users-table {
  display: table;
  width: 100%;
  margin: 0;
  table-layout: fixed;
  border-collapse: collapse;
  border-spacing: 0;
  color: var(--app-ink);
  font-size: calc(var(--u) * 11);
}
.users-table :is(th, td) {
  border: 0;
  padding: 0 calc(var(--u) * 10);
  text-align: left;
  white-space: nowrap;
  font-size: calc(var(--u) * 11);
  line-height: 1.4;
}
.users-table tr {
  border: 0;
}
.users-table th {
  height: calc(var(--u) * 32);
  background: var(--app-soft);
  color: var(--app-muted);
  font-size: calc(var(--u) * 10);
  font-weight: 600;
}
.users-table th:first-child {
  width: 20%;
}
.users-table th:nth-child(2) {
  width: 23%;
}
.users-table th:nth-child(3) {
  width: 41%;
}
.users-table th:last-child {
  width: 16%;
}
.users-table tbody tr {
  background: var(--app-surface);
}
.users-table td {
  height: calc(var(--u) * 38);
  border-bottom: 1px solid var(--app-border);
}
.row-actions {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--u) * 5);
  padding: calc(var(--u) * 5) calc(var(--u) * 6);
  border: 1px solid var(--app-border);
  border-radius: calc(var(--u) * 5);
  background: var(--app-surface);
  color: var(--app-ink);
  font-size: calc(var(--u) * 9);
}
.row-actions > i {
  font-size: calc(var(--u) * 6);
}
.users-table .user-name {
  font-size: calc(var(--u) * 12);
  font-weight: 550;
}
.users-table .user-email {
  padding-left: calc(var(--u) * 5);
  font-size: calc(var(--u) * 10);
  letter-spacing: calc(var(--u) * -0.05);
}
.status-active {
  display: inline-flex;
  align-items: center;
  gap: calc(var(--u) * 4);
  padding: calc(var(--u) * 4) calc(var(--u) * 5);
  border-radius: calc(var(--u) * 4);
  background: #e7f5ed;
  color: #27875a;
  font-size: calc(var(--u) * 8);
}
.status-active > i {
  width: calc(var(--u) * 3);
  height: calc(var(--u) * 3);
  border-radius: 50%;
  background: currentColor;
}
.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--u) * 7);
  min-height: calc(var(--u) * 37);
  padding: calc(var(--u) * 10) calc(var(--u) * 12);
  color: var(--app-muted);
  font-size: calc(var(--u) * 9);
}
.pagination {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 4);
}
.pagination > :is(span, b) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: calc(var(--u) * 22);
  height: calc(var(--u) * 23);
  border: 1px solid var(--app-border);
  border-radius: calc(var(--u) * 5);
  font-weight: 500;
}
.pagination > b {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
.pagination i {
  font-size: calc(var(--u) * 7);
}
.pagination .page-size {
  width: calc(var(--u) * 35);
  gap: calc(var(--u) * 7);
  margin-left: calc(var(--u) * 5);
}
.theme-appearance--top {
  --accent: #168f84;
  --accent-soft: #e2f3ef;
  border-radius: 12px;
}
.theme-appearance--top .application-preview {
  grid-template-columns: 1fr;
  grid-template-rows: calc(var(--u) * 50) 1fr;
}
.theme-appearance--top .app-sidebar,
.theme-appearance--top .header-menu {
  display: none;
}
.theme-appearance--top .app-header {
  grid-column: 1;
  padding-inline: calc(var(--u) * 18);
  background: var(--accent);
  border: 0;
  color: #fff;
}
.theme-appearance--top .header-brand {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 8);
}
.theme-appearance--top .header-brand strong {
  color: #fff;
}
.theme-appearance--top .brand-symbol {
  background: #ffffff26;
}
.theme-appearance--top .top-navigation {
  display: flex;
  align-self: stretch;
  align-items: center;
  gap: calc(var(--u) * 17);
  margin-left: calc(var(--u) * 15);
  color: #d6f2ed;
  font-size: calc(var(--u) * 12);
}
.theme-appearance--top .top-navigation > span {
  display: grid;
  align-items: center;
  height: 100%;
}
.theme-appearance--top .top-navigation > .is-selected {
  color: #fff;
  box-shadow: inset 0 calc(var(--u) * -3) #fff;
  font-weight: 650;
}
.theme-appearance--top .header-tools {
  color: #d6f2ed;
}
.theme-appearance--top .header-tools b {
  color: #fff;
}
.theme-appearance--top .header-tools > i:first-child,
.theme-appearance--top .header-tools > span:not(.avatar) {
  display: none;
}
.theme-appearance--top .avatar {
  background: #ffffff26;
  color: #fff;
}
.theme-appearance--top .app-main {
  grid-column: 1;
  padding: calc(var(--u) * 17);
}
.theme-appearance--top .app-title {
  margin-top: calc(var(--u) * 16);
}
.theme-appearance--top .users-card {
  border-radius: calc(var(--u) * 7);
}
.theme-appearance--top .users-table tbody tr {
  background: var(--app-surface);
}
.users-table td {
  height: calc(var(--u) * 38);
}
.theme-appearance--compact {
  --accent: #315f94;
  --accent-soft: #e8eff8;
  border-radius: 7px;
}
.theme-appearance--compact .application-preview {
  grid-template-columns: calc(var(--u) * 53) 1fr;
}
.theme-appearance--compact .app-sidebar {
  background: #203653;
  border-color: #2b4260;
}
.theme-appearance--compact .app-brand {
  justify-content: center;
  height: calc(var(--u) * 58);
  padding: 0;
}
.theme-appearance--compact .brand-symbol {
  background: #5e89bb;
}
.theme-appearance--compact .app-brand strong,
.theme-appearance--compact .nav-item > span,
.theme-appearance--compact .nav-section,
.theme-appearance--compact .sidebar-profile {
  display: none;
}
.theme-appearance--compact .app-navigation {
  padding: calc(var(--u) * 10) calc(var(--u) * 7);
}
.theme-appearance--compact .nav-item {
  justify-content: center;
  min-height: calc(var(--u) * 37);
  margin: 0 0 calc(var(--u) * 8);
  padding: calc(var(--u) * 8);
  color: #b4c9e4;
}
.theme-appearance--compact .nav-item--nested:not(.is-selected) {
  display: none;
}
.theme-appearance--compact .nav-item.is-selected {
  background: #4b6c99;
  color: #fff;
}
.theme-appearance--compact .nav-item > i {
  font-size: calc(var(--u) * 18);
}
.theme-appearance--compact .header-brand {
  display: flex;
  align-items: center;
}
.theme-appearance--compact .header-brand .brand-symbol {
  display: none;
}
.theme-appearance--compact .header-brand strong {
  color: var(--app-ink);
}
.theme-appearance--compact .header-menu {
  display: none;
}
.theme-appearance--compact .app-main {
  padding: calc(var(--u) * 16) calc(var(--u) * 18);
}
.theme-appearance--compact .users-card {
  border-radius: calc(var(--u) * 5);
}
.theme-looks[data-mode='dark'] .theme-appearance {
  --accent: #a58bed;
  --accent-soft: #352e4b;
}
.theme-looks[data-mode='dark'] .theme-appearance--top {
  --accent: #178f86;
  --accent-soft: #1c4845;
}
.theme-looks[data-mode='dark'] .theme-appearance--compact {
  --accent: #5985bb;
  --accent-soft: #283d59;
}
.theme-looks[data-mode='dark'] .status-active {
  background: #213f33;
  color: #86cba9;
}
.is-visible .theme-appearance {
  opacity: 1;
  transform: translate(-50%, -50%);
}
.is-visible .theme-appearance--sidebar {
  left: 36%;
  top: 42%;
  z-index: 1;
  transform: translate(-50%, -50%) rotate(-3deg);
}
.is-visible .theme-appearance--top {
  left: 50%;
  top: 50%;
  z-index: 2;
}
.is-visible .theme-appearance--compact {
  left: 64%;
  top: 58%;
  z-index: 3;
  transform: translate(-50%, -50%) rotate(3deg);
}
@media (max-width: 640px) {
  .theme-appearance {
    width: 80%;
    border-radius: 6px;
  }
  .is-visible .theme-appearance--sidebar {
    left: 40%;
    top: 34%;
    transform: translate(-50%, -50%) rotate(-4deg);
  }
  .is-visible .theme-appearance--compact {
    left: 60%;
    top: 66%;
    transform: translate(-50%, -50%) rotate(4deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .theme-appearance {
    transition: none;
  }
}
</style>
