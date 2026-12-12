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
    { key: 'research', label: '本科科研', aliases: ['科研', '科研路径', '进实验室'], detail: '选课题、联系导师、做第一次汇报', file: 'draft/科研路径：从进入实验室到形成学术资产' },
    { key: 'competition', label: '科创竞赛', aliases: ['竞赛', '创赛', '比赛', '创赛路径'], detail: '选比赛、组队、准备答辩', file: 'draft/创赛路径：从想法到可评审项目' },
    { key: 'startup', label: '创业实践', aliases: ['创业', '创业路径'], detail: '访谈用户、试用原型、申请项目支持', file: 'draft/创业路径：从想法到真实验证' },
  ] },
  { label: '资源与模板', pages: [
    { key: 'map', label: '项目与赛事', detail: '查 PRP、大创、比赛和校内资源', file: 'draft/交大科创资源地图' },
    { key: 'templates', label: '实用模板', detail: '导师邮件、招募、答辩等 18 份模板', file: 'draft/工具与模板库' },
    { key: 'skills', label: '项目协作方法', detail: '查资料、拆任务、分工与复盘', file: 'draft/科创通用能力' },
    { key: 'cases', label: '交大项目实例', aliases: ['案例', '棱镜案例库', '案例收录说明'], detail: '从进组到创业，读四段交大学生经历', file: 'draft/棱镜案例库' },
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
  map: '交大项目、赛事与校内资源',
  templates: '实用模板',
  skills: '项目协作方法',
  cases: '交大项目实例与棱镜访谈',
  overview: '关于交大科创生存手册',
}
export const headings = {
  templates: templateNames,
  start: {
    '核心问题': '从一个问题开始',
    '先给结论': '先给自己两周',
    '第二步：检查约束': '第二步：盘点时间和资源',
    '第三步：选择路径': '科研、竞赛和创业怎么选？',
    '科研更适合': '本科科研 · 比较两场活动的到场率',
    '创赛更适合': '科创竞赛 · 做一套候补方案',
    '创业验证更适合': '创业实践 · 找一个社团试用',
    '潜在风险': '什么时候该调整安排？',
  },
  research: {
    '核心问题': '第一次读组里的论文',
    '先给结论': '和导师约好第一次汇报',
    '1. 认路：科研在做什么': '1. 本科生可以做哪些研究任务？',
    '2. 官方入口': '2. 见习、PRP 和自主选题怎么选？',
    '3. 入场：方向、导师与课题': '3. 怎么选方向、找导师？',
    '4. 执行：跑通第一个任务': '4. 进组后怎么完成第一个任务？',
    '把任务写成可检查形式': '怎样算复现了论文里的图？',
    '每周循环': '每周怎么准备组会？',
    '5. 产出：形成研究资产': '5. 哪些研究记录值得保留？',
    '我的理解': '怎么讲清自己的贡献？',
  },
  competition: {
    '核心问题': '报名前先看哪几条？',
    '先给结论': '拿着作品读规则',
    '1. 认路：赛事不是同一种游戏': '1. 各类比赛看重什么？',
    '2. 选赛：建立赛事匹配表': '2. 怎么选适合项目的比赛？',
    '3. 成型：从 idea 到项目逻辑': '3. 用一页纸讲清项目',
    '4. 验证：让三条线一致': '4. 验证技术、应用和价值',
    '5. 组织：组队与推进': '5. 怎么组队和分工？',
    '6. 表达：材料、PPT 与答辩': '6. 准备材料、PPT 和答辩',
    '风险与退出条件': '来不及提交怎么办？',
    '我的理解': '赛后最值得再想的一问',
  },
  startup: {
    '核心问题': '从第一位使用者开始',
    '先给结论': '请对方演示一次',
    '1. 区分四种状态': '1. 你的项目做到哪一步了？',
    '2. 官方入口': '2. 交大有哪些课程、经费和场地？',
    '3. 验证问题': '3. 访谈用户，确认需求',
    '4. 验证方案': '4. 用原型测试方案',
    '5. 定义有效证据': '5. 用户的哪些行为能说明需求？',
    '6. 从 Demo 到 MVP': '6. 第一版产品要做到什么程度？',
    '我的理解': '回访时可以留意什么？',
  },
  map: {
    '核心问题': '近期安排与常用入口',
    '使用原则': '看通知和登录平台',
    '大学生创新实践计划': '大学生创新实践计划（大创）',
    '其他赛事': '数学建模、电子设计与计算机竞赛',
    '设备、加工与算力': '设备借用、3D 打印与交我算',
    '资源条目收录字段': '怎样补充新入口？',
    '后续行动': '反馈失效链接',
  },
  skills: {
    '先给结论': '分工前先写一句话',
    '1. 信息检索与来源判断': '1. 怎么查通知和找论文？',
    '2. 任务拆解与最小交付': '2. 怎么把大任务拆到这周？',
    '4. 使用 AI 工具的边界': '4. 用 AI 查资料和参赛',
    '8. 复盘与止损': '8. 复盘后还要继续吗？',
    '我的理解': '给之后的自己留个记录',
  },
  cases: {
    '核心问题': '从报道中能学到什么？',
    '案例索引': '四个交大项目',
    '科研': '从物联网项目到随机计算实验室',
    '创赛': '把航空航天作品做成一门课',
    '创业': '轻流如何搭起预约系统',
    '通用能力与退出': '“交·言”怎样调研校园问题',
    '当前状态': '关于棱镜访谈',
    '三色光谱': '访谈会问哪些问题？',
    '案例结构': '怎样整理访谈？',
    '我的理解': '读完之后还可以追问什么？',
  },
  overview: {
    '核心问题': '手册能帮你做什么？',
    '这是什么': '谁在维护手册？',
    '三条路径不是等级': '同一个问题，三种做法',
    '后续行动': '这周就能试的一件事',
  },
}

// Students often search for an abbreviation instead of the official project name.
export const sectionAliases = {
  map: {
    '本科生研究计划（PRP）管理平台': ['PRP', 'PRP报名', 'PRP选题', 'PRP学分'],
    '暑期本科生科研见习': ['暑期见习', '暑研', '暑期科研', '科研见习'],
    '大学生创新实践计划': ['大创申报', '大创立项', '国创', '市创'],
    '䇹政项目': ['君政', '君政项目', 'junzheng'],
    '学生概念验证项目': ['概念验证', '创业经费'],
    '孵化空间与创业支持': ['孵化器', '零号湾', '专利', '知识产权', '创业基金'],
    '挑战杯': ['大挑', '小挑', '盛宣怀杯'],
    '其他赛事': ['美赛', '数模', 'MCM', 'ICM', '电赛'],
    '图书馆、文献与写作': ['数据库', '文献传递', '馆际互借'],
    '设备、加工与算力': ['算力', '超算', '设备图书馆', '3D打印', '交大云盘', '正版软件'],
    '学生事务与个人支持': ['生涯咨询', '心理咨询', '一门式'],
  },
  research: {
    '6. 复盘、转向与退出': ['退选', '退出', 'PRP退出', '退组'],
  },
  skills: {
    '1. 信息检索与来源判断': ['查论文', '找文献', '文献检索'],
  },
}

// Shortcuts point at the actual instructions in each note.
export const shortcuts = {
  start: [['明确目标', '第一步-明确目标'], ['盘点时间', '第二步-检查约束'], ['比较三个方向', '第三步-选择路径']],
  research: [['查 PRP', '_2-官方入口'], ['找导师', '_3-入场-方向、导师与课题'], ['进组后做什么', '_4-执行-跑通第一个任务']],
  competition: [['选比赛', '_2-选赛-建立赛事匹配表'], ['组队分工', '_5-组织-组队与推进'], ['准备答辩', '_6-表达-材料、ppt-与答辩']],
  startup: [['访谈用户', '_3-验证问题'], ['做原型', '_4-验证方案'], ['验证需求', '_5-定义有效证据']],
  map: [['交大 PRP', '本科生研究计划-prp-管理平台'], ['大创', '大学生创新实践计划'], ['赛事官网', '赛事官方入口'], ['校内资源', '支持资源']],
  templates: [['导师邮件', '导师联系邮件骨架'], ['周报', '周报骨架'], ['答辩题库', '答辩问题库'], ['用户访谈', '用户问题访谈']],
  cases: [['本科生进组', '科研'], ['课程与竞赛', '创赛'], ['校友创业', '创业'], ['校园调研', '通用能力与退出']],
  skills: [['查文献', '_1-信息检索与来源判断'], ['分工', '_5-团队协作'], ['求助', '_6-反馈与求助'], ['复盘', '_8-复盘与止损']],
}

export function link(key, anchor = '') {
  const page = pages.find(page => page.key === key)
  if (!page) throw Error(`Unknown page: ${key}`)
  return base + page.file + (anchor ? '#' + anchor : '')
}
