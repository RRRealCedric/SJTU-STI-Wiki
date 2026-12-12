export const base = '/SJTU-STI-Wiki/'
export const repo = 'https://github.com/RRRealCedric/SJTU-STI-Wiki'
export const origin = 'https://rrrealcedric.github.io'

// Explicit publication list. Use stable keys for links in the site templates.
export const sections = [
  { label: '从这里开始', pages: [
    { key: 'start', label: '选择你的路径', file: 'draft/开始之前：我是否需要做科创' },
    { key: 'outline', label: '手册完整大纲', file: 'SJTU STI Survival Manual 大纲' },
  ] },
  { label: '三条路径', pages: [
    { key: 'research', label: '科研', detail: '从进入实验室到形成学术资产', file: 'draft/科研路径：从进入实验室到形成学术资产' },
    { key: 'competition', label: '创赛', detail: '从想法到可评审项目', file: 'draft/创赛路径：从想法到可评审项目' },
    { key: 'startup', label: '创业', detail: '从想法到真实验证', file: 'draft/创业路径：从想法到真实验证' },
  ] },
  { label: '行动工具', pages: [
    { key: 'skills', label: '科创通用能力', detail: '检索、执行、协作与复盘', file: 'draft/科创通用能力' },
    { key: 'map', label: '资源地图', detail: '校内平台与赛事官方入口', file: 'draft/交大科创资源地图' },
    { key: 'templates', label: '工具与模板库', detail: '邮件、清单与工作表', file: 'draft/工具与模板库' },
    { key: 'cases', label: '案例资料库', detail: '经授权、脱敏的过程档案', file: 'draft/棱镜案例库' },
  ] },
  { label: '项目与治理', pages: [
    { key: 'overview', label: '关于手册', file: 'draft/SJTU STI Wiki 首页' },
    { key: 'charter', label: '项目章程', file: 'SJTU STI Wiki 项目章程' },
    { key: 'standards', label: '内容模型与编辑规范', file: 'SJTU STI Wiki 内容模型与编辑规范' },
    { key: 'manual', label: '网站维护手册', file: 'SJTU STI Wiki 网站维护手册' },
    { key: 'readme', label: '参与贡献', file: 'README' },
  ] },
]

export const pages = sections.flatMap(group => group.pages)
export const paths = sections[1].pages
export const tools = sections[2].pages

export function link(key, anchor = '') {
  const page = pages.find(page => page.key === key)
  if (!page) throw Error(`Unknown page: ${key}`)
  return base + page.file + (anchor ? '#' + anchor : '')
}
