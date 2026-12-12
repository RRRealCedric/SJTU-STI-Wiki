import { paths, repo, tools, link, compare, templateNames } from './catalog.mjs'
import { readNote, escape } from './markdown.mjs'
import { layout } from './layout.mjs'
import { icon } from './icons.mjs'

export function home() {
  const { data } = readNote('index')
  const quick = ['导师联系邮件骨架', '周报骨架', '赛事匹配表', '答辩问题库', '用户问题访谈', '复盘模板']
  const stops = ['top', 'six-principles', 'paths', 'home-links-title']
  const labels = ['首页', '开始前自查', '入门指南', '资源与模板']
  const anchors = [0, 2.45, 10.75, 18].map(stop => `<div style="--stop:${stop}"></div>`)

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

      <section id="six-principles" class="scene principles" aria-label="开始前自查">
        <p class="eyebrow">开始前自查</p>
        <h2>我现在适合做科创吗？</h2>
        <dl>${data.principles.map(([label, a, b]) =>
          `<div><dt>${escape(label)}</dt><dd>${escape(a)}<br>${escape(b)}</dd></div>`
        ).join('')}</dl>
        <a class="text-link" href="${link('start')}">查看完整自查指南 ${icon('next')}</a>
      </section>

      <section id="paths" class="scene journeys" aria-label="入门指南">
        <h2>入门指南</h2>
        <nav>${paths.map(p => `<a href="${link(p.key)}"><strong>${p.label} ${icon('diagonal')}</strong><span>${p.detail}</span></a>`).join('')}</nav>
        <a class="text-link" href="${compare}">还没想好？比较三个方向 ${icon('next')}</a>
      </section>

      <section id="home-links-title" class="scene desk" aria-label="资源与模板">
        <div class="desk-bar"><h2>资源与模板</h2><a class="text-link" href="${link('overview')}">关于手册 ${icon('next')}</a></div>
        <nav class="tool-list">${tools.map(p => `<a href="${link(p.key)}">
          ${icon(p.key)}<strong>${p.label}</strong><span>${p.detail}</span>${icon('diagonal')}</a>`).join('')}
        </nav>
        <nav class="quick" aria-label="常用模板">${quick.map(label => `<a href="${link('templates', label)}">${templateNames[label] || label}</a>`).join('')}</nav>
        <footer><span>由上海交通大学校团委科创协会维护</span><a href="${repo}" target="_blank" rel="noopener">参与贡献 ${icon('diagonal')}</a></footer>
      </section>
    </div>

    <div class="transport">
      <a class="advance" href="#six-principles"><span>${icon('down')}</span><b>开始前自查</b></a>
      <nav aria-label="首页进度">${stops.map((id, i) => `<a aria-label="${labels[i]}" title="${labels[i]}" href="#${id}"></a>`).join('')}</nav>
      <button class="motion" aria-label="暂停动画" aria-pressed="false">${icon('pause')}${icon('play')}</button>
    </div>
  </main>` })
}
