import { paths, tools, link, preface, templateNames } from './catalog.mjs'
import { readNote, escape } from './markdown.mjs'
import { layout } from './layout.mjs'
import { icon } from './icons.mjs'

export function home() {
  const { data } = readNote('index')
  const quick = ['导师联系邮件骨架', '周报骨架', '赛事匹配表', '答辩问题库', '用户问题访谈', '项目成果记录']
  const stops = [
    ['top', '首页', 0], ['outcomes', '项目成果', 2.45],
    ['paths', '入门指南', 10.75], ['home-links-title', '资源与模板', 18],
  ]
  const anchors = stops.map(([, , stop]) => `<div style="--stop:${stop}"></div>`)

  return layout({ title: data.title, home: true, content: `
  <div id="track" aria-hidden="true">${anchors.join('')}</div>
  <main id="main">
    <canvas id="fibres" aria-hidden="true"></canvas>
    <div id="stage">
      <section id="top" class="scene hero" aria-label="${escape(data.title)}">
        <p class="eyebrow">${escape(data.title)}</p>
        <h1>${data.headline.map(line => `<span>${escape(line)}</span>`).join(' ')}</h1>
        <p class="intro">${data.intro.map(escape).join('<br>')}</p>
        <div class="hero-links">
          <a class="pill primary" href="#paths">查看入门指南 <span>${icon('next')}</span></a>
          <a class="pill secondary" href="#home-links-title">${icon('book')} 资源与模板</a>
        </div>
      </section>

      <section id="outcomes" class="scene outcomes" aria-label="项目成果">
        <h2>做完能留下什么？</h2>
        <nav aria-label="查看各类项目成果">${paths.map(({ key, label }) => {
          const [work, result] = data.outcomes[key]
          return `<a href="${link(key, '项目成果')}"><strong>${label}</strong>
            <span>${escape(work)}<small>${escape(result)}</small></span>${icon('diagonal')}</a>`
        }).join('')}</nav>
        <div class="afterword"><p>${escape(data.message)}</p><a class="text-link" href="${preface}">读发刊词 ${icon('next')}</a></div>
      </section>

      <section id="paths" class="scene journeys" aria-label="入门指南">
        <h2>入门指南</h2>
        <nav>${paths.map(p => `<a href="${link(p.key)}"><strong>${p.label} ${icon('diagonal')}</strong><span>${p.detail}</span></a>`).join('')}</nav>
        <a class="text-link" href="${link('cases', '案例索引')}">看交大学生做过的项目 ${icon('next')}</a>
      </section>

      <section id="home-links-title" class="scene desk" aria-label="资源与模板">
        <div class="desk-bar"><h2>资源与模板</h2><a class="text-link" href="${link('overview')}">关于手册 ${icon('next')}</a></div>
        <nav class="tool-list">${tools.map(p => `<a href="${link(p.key)}">
          ${icon(p.key)}<strong>${p.label}</strong><span>${p.detail}</span>${icon('diagonal')}</a>`).join('')}
        </nav>
        <nav class="quick" aria-label="常用模板">${quick.map(label => `<a href="${link('templates', label)}">${templateNames[label] || label}</a>`).join('')}</nav>
        <footer><span>由上海交通大学校团委科创协会维护</span><a href="${link('readme', '参与贡献')}">参与贡献 ${icon('next')}</a></footer>
      </section>
    </div>

    <div class="transport">
      <a class="advance" href="#${stops[1][0]}"><span>${icon('down')}</span><b>${stops[1][1]}</b></a>
      <nav aria-label="首页进度">${stops.map(([id, label]) => `<a aria-label="${label}" title="${label}" href="#${id}"></a>`).join('')}</nav>
      <button class="motion" aria-label="暂停动画" aria-pressed="false">${icon('pause')}${icon('play')}</button>
    </div>
  </main>` })
}
