export const base = '/SJTU-STI-Wiki/'
export const repo = 'https://github.com/RRRealCedric/SJTU-STI-Wiki'
export const origin = 'https://rrrealcedric.github.io'

// Explicit publication list. Use stable keys for links in the site templates.
export const sections = [
  { label: '从这里开始', pages: [
    { key: 'start', label: '我适合做科创吗？', file: 'draft/开始之前：我是否需要做科创' },
    { key: 'outline', label: '手册完整大纲', file: 'SJTU STI Survival Manual 大纲' },
  ] },
  { label: '入门指南', pages: [
    { key: 'research', label: '本科科研', aliases: ['科研', '科研路径'], detail: '找导师、进实验室、做研究记录', file: 'draft/科研路径：从进入实验室到形成学术资产' },
    { key: 'competition', label: '科创竞赛', aliases: ['竞赛', '创赛', '比赛', '创赛路径'], detail: '选比赛、组队、准备答辩', file: 'draft/创赛路径：从想法到可评审项目' },
    { key: 'startup', label: '创业实践', aliases: ['创业', '创业路径'], detail: '访谈用户、做原型、验证需求', file: 'draft/创业路径：从想法到真实验证' },
  ] },
  { label: '资源与模板', pages: [
    { key: 'map', label: '项目与赛事', detail: '交大 PRP、挑战杯、创新大赛官网', file: 'draft/交大科创资源地图' },
    { key: 'templates', label: '实用模板', detail: '导师邮件、周报、项目一页纸', file: 'draft/工具与模板库' },
    { key: 'skills', label: '项目协作方法', detail: '查资料、拆任务、分工与复盘', file: 'draft/科创通用能力' },
    { key: 'cases', label: '案例收录说明', detail: '暂无公开案例，了解访谈与审核流程', file: 'draft/棱镜案例库' },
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

// Public labels can change without invalidating links to the original notes.
export const templateNames = {
  '路径选择卡': '方向自查表',
  '导师联系邮件骨架': '导师邮件模板',
  '周报骨架': '周报模板',
  '答辩问题库': '答辩题库',
  '用户问题访谈': '用户访谈提纲',
}
export const compare = link('start','第三步-选择路径')

// Display titles use student-facing terms. IDs and search aliases keep the original wording.
export const titles = {
  start: '我适合做科创吗？',
  research: '本科科研入门',
  competition: '科创竞赛入门',
  startup: '创业实践入门',
  map: '交大项目与赛事入口',
  templates: '实用模板',
  skills: '项目协作方法',
  cases: '棱镜案例收录说明',
  overview: '关于交大科创生存手册',
}
export const headings = {
  templates: templateNames,
  start: {
    '第二步：检查约束': '第二步：盘点时间和资源',
    '第三步：选择路径': '科研、竞赛和创业怎么选？',
    '科研更适合': '本科科研',
    '创赛更适合': '科创竞赛',
    '创业验证更适合': '创业实践',
  },
  research: {
    '1. 认路：科研在做什么': '1. 本科生可以做哪些研究任务？',
    '3. 入场：方向、导师与课题': '3. 怎么选方向、找导师？',
    '4. 执行：跑通第一个任务': '4. 进组后怎么完成第一个任务？',
    '5. 产出：形成研究资产': '5. 哪些研究记录值得保留？',
  },
  competition: {
    '1. 认路：赛事不是同一种游戏': '1. 各类比赛看重什么？',
    '2. 选赛：建立赛事匹配表': '2. 怎么选适合项目的比赛？',
    '3. 成型：从 idea 到项目逻辑': '3. 用一页纸讲清项目',
    '4. 验证：让三条线一致': '4. 验证技术、应用和价值',
    '5. 组织：组队与推进': '5. 怎么组队和分工？',
    '6. 表达：材料、PPT 与答辩': '6. 准备材料、PPT 和答辩',
  },
  startup: {
    '3. 验证问题': '3. 访谈用户，确认需求',
    '4. 验证方案': '4. 用原型测试方案',
    '5. 定义有效证据': '5. 用户的哪些行为能说明需求？',
  },
}

// Shortcuts point at the actual instructions in each note.
export const shortcuts = {
  start: [['明确目标', '第一步-明确目标'], ['盘点时间', '第二步-检查约束'], ['比较三个方向', '第三步-选择路径']],
  research: [['查 PRP', '_2-官方入口'], ['找导师', '_3-入场-方向、导师与课题'], ['进组后做什么', '_4-执行-跑通第一个任务']],
  competition: [['选比赛', '_2-选赛-建立赛事匹配表'], ['组队分工', '_5-组织-组队与推进'], ['准备答辩', '_6-表达-材料、ppt-与答辩']],
  startup: [['访谈用户', '_3-验证问题'], ['做原型', '_4-验证方案'], ['验证需求', '_5-定义有效证据']],
  map: [['交大 PRP', '本科生研究计划-prp-管理平台'], ['创新创业网', '上海交通大学创新创业网'], ['赛事官网', '赛事官方入口']],
  templates: [['导师邮件', '导师联系邮件骨架'], ['周报', '周报骨架'], ['答辩题库', '答辩问题库'], ['用户访谈', '用户问题访谈']],
}

export function link(key, anchor = '') {
  const page = pages.find(page => page.key === key)
  if (!page) throw Error(`Unknown page: ${key}`)
  return base + page.file + (anchor ? '#' + anchor : '')
}
