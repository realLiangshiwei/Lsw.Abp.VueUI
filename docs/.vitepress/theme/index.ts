import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@lsw-abpvue/theme-basic/style.css';
import DefaultTheme from 'vitepress/theme';
import DocsDemo from './DocsDemo.vue';
import DocsHome from './DocsHome.vue';
import DocsImage from './DocsImage.vue';
import DocsClip from './DocsClip.vue';
import DocsLayout from './DocsLayout.vue';
import './style.css';
import './home.css';

export default {
  extends: DefaultTheme,
  Layout: DocsLayout,
  enhanceApp({ app }: Parameters<NonNullable<typeof DefaultTheme.enhanceApp>>[0]) {
    app.component('DocsDemo', DocsDemo);
    app.component('DocsHome', DocsHome);
    app.component('DocsImage', DocsImage);
    app.component('DocsClip', DocsClip);
  },
};
