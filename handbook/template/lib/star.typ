#import "palette.typ": *
#import "sky.typ": sparkle
#import "star-theme.typ": pad2, star-part, star-theme, star-toc
#import "../book_local/bookly-components.typ": minitoc

#let body-style(it) = {
  set par(leading: 0.95em, spacing: 1.35em, justify: true)
  set text(fill: ink)
  it
}

#let key(body) = text(fill: star-blue, weight: "bold", body)

#let kicker(body, fill: star-blue) = text(size: 8.5pt, weight: "bold", fill: fill, tracking: 0.14em, body)

#let tag(body, fill: star-blue) = box(
  inset: (x: 0.55em),
  outset: (y: 0.28em),
  radius: 2pt,
  stroke: 0.5pt + fill.lighten(45%),
  text(size: 0.85em, fill: fill, body),
)

#let star-meter(n, fill: star-blue) = range(5).map(i => {
  if i + 1 <= n {
    sparkle(size: 10pt, fill: fill)
  } else if i < n {
    box(width: 10pt, height: 10pt, {
      place(left + top, sparkle(size: 10pt, fill: hair))
      place(left + top, box(width: 5pt, height: 10pt, clip: true, sparkle(size: 10pt, fill: fill)))
    })
  } else {
    sparkle(size: 10pt, fill: hair)
  }
}).join(h(1.5pt))

#let rating-row(difficulty: none, recommend: none, rec-note: none) = block(
  width: 100%,
  above: 0.05em,
  below: 0.55em,
  inset: (x: 0.75em, y: 0.35em),
  radius: 3pt,
  fill: paper-tint,
  stroke: (left: 2pt + star-blue.lighten(35%)),
)[
  #set par(justify: false, leading: 0.7em)
  #if difficulty != none {
    text(size: 0.92em, weight: "bold", fill: star-blue)[难度指数]
    h(0.45em)
    box(baseline: 1pt, star-meter(difficulty))
  }
  #if difficulty != none and recommend != none {
    h(1.5em)
  }
  #if recommend != none {
    text(size: 0.92em, weight: "bold", fill: star-blue)[推荐指数]
    h(0.45em)
    if type(recommend) == int or type(recommend) == float {
      box(baseline: 1pt, star-meter(recommend))
      if rec-note != none {
        h(0.35em)
        text(size: 0.92em, fill: ink-soft, rec-note)
      }
    } else {
      text(size: 0.94em, fill: ink, recommend)
    }
  }
]

#let blockquote(body) = block(
  width: 100%,
  above: 0.65em,
  below: 0.65em,
  inset: (left: 0.9em, right: 0.8em, y: 0.45em),
  fill: paper-tint,
  stroke: (left: 2.2pt + star-blue.lighten(30%)),
)[
  #set par(leading: 0.85em)
  #text(size: 0.96em, fill: ink, body)
]

#let ratio-bar(parts) = {
  let shades = (0%, 28%, 50%, 66%, 78%)
  let total = parts.map(p => p.at(1)).sum()
  let has-narrow = parts.any(p => p.at(1) / total < 0.16)
  block(width: 100%, breakable: false, {
    block(width: 100%, radius: 3pt, clip: true, grid(
      columns: parts.map(p => p.at(1) / total * 100%),
      ..parts.enumerate().map(((i, p)) => {
        let share = p.at(1) / total
        let narrow = share < 0.16
        let bg = star-blue.lighten(shades.at(calc.min(i, shades.len() - 1)))
        box(
          width: 100%,
          inset: (y: 0.45em),
          fill: bg,
          align(center, text(
            size: if share < 0.08 { 0.72em } else { 0.8em },
            weight: "bold",
            fill: if i < 3 { white } else { star-blue.darken(20%) },
          )[#if narrow [#p.at(1)%] else [#p.at(0) #p.at(1)%]]),
        )
      }),
    ))
    if has-narrow {
      v(0.35em)
      set par(leading: 0.55em, justify: false)
      parts.enumerate().map(((i, p)) => {
        let bg = star-blue.lighten(shades.at(calc.min(i, shades.len() - 1)))
        box({
          box(width: 6.5pt, height: 6.5pt, radius: 1.5pt, fill: bg, baseline: 0.5pt)
          h(0.35em)
          text(size: 0.82em, fill: ink)[#p.at(0) #text(fill: ink-soft)[#p.at(1)%]]
        })
      }).join(h(0.95em))
    }
  })
}

#let grade-bar = ratio-bar

#let course-card(
  code: [——],
  credit: [——],
  term: [——],
  category: [——],
  prereq: [——],
  exam: [——],
  teachers: none,
  grading: none,
  ratings: none,
  keywords: (),
  quote: none,
  posts: none,
  files: none,
  note: none,
) = {
  set par(leading: 0.65em, justify: false)
  let wide(label, body) = (key(label), table.cell(colspan: 3, body))
  let rows = (
    key[课程代码], code, key[学分], credit,
    key[建议学期], term, key[课程类别], category,
    key[先修课程], prereq, key[考核形式], exam,
  )
  if teachers != none {
    rows += wide([近年教师], teachers)
  }
  if grading != none {
    rows += wide([成绩构成], ratio-bar(grading))
  }
  if ratings != none {
    rows += wide([课程印象], grid(
      columns: (1fr,) * ratings.len(),
      ..ratings.map(r => [#text(size: 0.9em, fill: ink-soft, r.at(0))#h(0.6em)#star-meter(r.at(1))]),
    ))
  }
  if keywords.len() > 0 {
    rows += wide([关键词], keywords.map(k => tag(k)).join(h(0.5em)))
  }
  let counts = ()
  if posts != none { counts.push([评价 *#posts* 篇]) }
  if files != none { counts.push([资料 *#files* 份]) }
  let rule = 0.8pt + star-blue.lighten(60%)
  table(
    columns: (auto, 1fr, auto, 1fr),
    stroke: none,
    align: left + horizon,
    inset: (x: 8pt, y: 9.5pt),
    fill: (x, y) => if y == 0 { star-blue } else if calc.even(y) { paper-tint } else { white },
    table.header(table.cell(colspan: 4, grid(
      columns: (1fr, auto),
      align: (left + horizon, right + horizon),
      text(fill: white, weight: "bold", size: 1.1em)[#sparkle(size: 0.75em) #h(0.2em) 课程档案 / COURSE PROFILE],
      text(size: 0.85em, fill: white.transparentize(12%), counts.join([　·　])),
    ))),
    ..rows,
    ..if quote != none {
      (table.cell(
        colspan: 4,
        fill: white,
        inset: (x: 12pt, top: 14pt, bottom: 12pt),
        stroke: (top: rule, bottom: rule),
        grid(
          columns: (auto, 1fr),
          column-gutter: 0.7em,
          align: (left + top, left + horizon),
          text(size: 2.6em, weight: "bold", fill: gold, baseline: 0.28em)[“],
          text(size: 1.05em, fill: ink)[#key[印象]#h(0.8em)#quote],
        ),
      ),)
    },
    ..if note != none {
      (table.cell(
        colspan: 4,
        fill: white,
        inset: (x: 12pt, top: 8pt, bottom: 0pt),
        text(size: 0.8em, fill: ink-soft, note),
      ),)
    },
  )
}

#let lead(body) = block(below: 1.5em, text(size: 12pt, fill: ink.lighten(15%), body))

#let filled(value) = value != none and value != []

#let sections(level, spec, fields) = for (name, title) in spec {
  let body = fields.at(name, default: none)
  if filled(body) {
    heading(depth: level, title)
    body
  }
}

#let radar(scores, size: 138pt, dark: false) = {
  let count = scores.len()
  let reach = size * 0.29
  let cx = size / 2
  let cy = size * 0.46
  let web = if dark { white.transparentize(72%) } else { star-blue.lighten(72%) }
  let edge = if dark { gold } else { star-blue }
  let area = if dark { gold.transparentize(62%) } else { star-blue.transparentize(74%) }
  let at(i, k) = (
    cx + reach * k * calc.cos(-90deg + i * 360deg / count),
    cy + reach * k * calc.sin(-90deg + i * 360deg / count),
  )
  box(width: size, height: size * 0.9, {
    for k in (0.2, 0.4, 0.6, 0.8, 1.0) {
      place(polygon(fill: none, stroke: 0.5pt + web, ..range(count).map(i => at(i, k))))
    }
    for i in range(count) {
      place(line(start: (cx, cy), end: at(i, 1.0), stroke: 0.5pt + web))
    }
    place(polygon(fill: area, stroke: 1.3pt + edge, ..scores.enumerate().map(((i, s)) => at(i, s.at(1) / 5))))
    for (i, s) in scores.enumerate() {
      let dot = at(i, s.at(1) / 5)
      place(dx: dot.at(0) - 2.4pt, dy: dot.at(1) - 2.4pt, circle(
        radius: 2.4pt,
        fill: if dark { white } else { gold },
        stroke: 0.8pt + if dark { gold } else { white },
      ))
      let spot = at(i, 1.34)
      place(dx: spot.at(0) - 30pt, dy: spot.at(1) - 5pt, box(width: 60pt, align(center, text(
        size: 7.5pt,
        fill: if dark { white.transparentize(15%) } else { ink-soft },
        s.at(0),
      ))))
    }
  })
}

#let score-bar(n) = range(5).map(i => {
  let frac = calc.max(0.0, calc.min(1.0, float(n) - i))
  if frac >= 1.0 {
    box(width: 17pt, height: 5pt, radius: 2.5pt, fill: star-blue)
  } else if frac <= 0.0 {
    box(width: 17pt, height: 5pt, radius: 2.5pt, fill: hair)
  } else {
    box(width: 17pt, height: 5pt, radius: 2.5pt, clip: true, fill: hair,
      place(left + top, rect(width: 17pt * frac, height: 5pt, fill: star-blue, stroke: none))
    )
  }
}).join(h(2pt))

#let score-names = (
  recommend: "推荐程度",
  difficulty: "内容难度",
  workload: "工作量",
  exam: "考核难度",
  gain: "课程收获",
)

#let score-panel(scores) = {
  let rated = score-names.pairs().filter(((name, _)) => scores.at(name, default: none) != none)
  if rated.len() > 0 {
    let charted = rated.len() >= 3
    let rows = rated.map(((name, title)) => (
      text(size: 9.5pt, fill: ink, title),
      score-bar(scores.at(name)),
      text(size: 11pt, weight: "bold", fill: star-blue)[#scores.at(name)#text(
        size: 7.5pt,
        fill: ink-soft,
        weight: "regular",
        " / 5",
      )],
    )).flatten()
    let ledger = block(width: 100%, inset: (x: 18pt, top: 13pt, bottom: 11pt), {
      grid(
        columns: (1fr, auto),
        align: (left + horizon, right + horizon),
        [#sparkle(size: 8pt) #h(0.25em) #kicker[五 维 自 评]],
        text(size: 7.5pt, fill: ink-soft, tracking: 0.08em)[原稿评分 · 满分 5（支持半星）],
      )
      v(0.5em)
      grid(
        columns: (auto, 1fr, auto),
        inset: (x, y) => (left: if x == 0 { 0pt } else { 14pt }, y: 5.5pt),
        align: (left + horizon, left + horizon, right + horizon),
        stroke: (x, y) => (top: if y == 0 { 0.8pt + star-blue } else { 0.5pt + hair }),
        ..rows,
      )
    })
    let chart = block(width: 100%, inset: (x: 10pt, y: 8pt), {
      place(top + left, dx: 4pt, dy: 2pt, sparkle(size: 6pt, fill: white))
      place(top + right, dx: -8pt, dy: 12pt, sparkle(size: 9pt, fill: gold))
      place(bottom + left, dx: 12pt, dy: -4pt, sparkle(size: 5pt, fill: white))
      place(bottom + right, dx: -2pt, dy: -8pt, sparkle(size: 6pt, fill: white))
      align(center + horizon, radar(rated.map(((name, title)) => (title, scores.at(name))), dark: true))
    })
    block(
      width: 100%,
      above: 1em,
      below: 0pt,
      radius: 8pt,
      clip: true,
      stroke: 0.8pt + star-blue.lighten(55%),
      breakable: false,
      {
        set par(leading: 0.65em, spacing: 0.65em, justify: false)
        if charted {
          grid(
            columns: (168pt, 1fr),
            align: (center + horizon, left + horizon),
            fill: (x, y) => if x == 0 {
              gradient.linear(angle: 50deg, night, star-blue, star-blue.lighten(18%))
            } else {
              white
            },
            chart, ledger,
          )
        } else {
          ledger
        }
      },
    )
  }
}

#let post-head(label, author, fields, source: none, source-label: [来源]) = block(
  above: 3em,
  below: 0pt,
  width: 100%,
  sticky: true,
  breakable: false,
)[
  #counter("star-post").step()
  #{
    show heading: none
    heading(depth: 2)[#label · #author]
  }
  #set par(leading: 0.65em, spacing: 0.65em, justify: false)
  #line(length: 100%, stroke: 1.8pt + star-blue)
  #v(0.35em)
  #grid(
    columns: (1fr, auto),
    align: (left + bottom, right + bottom),
    [
      #kicker[#label #context pad2(counter("star-post").get().first())]
      #v(0.1em)
      #text(size: 17pt, weight: "bold", fill: ink, author)
    ],
    if filled(source) { text(size: 8.5pt, fill: ink-soft)[#source-label　#source] },
  )
  #let shown = fields.filter(f => filled(f.at(1)))
  #let cells = shown.map(f => box[#text(size: 8.5pt, fill: ink-soft, f.at(0))#h(0.6em)#text(size: 10.5pt, fill: ink, f.at(1))])
  #if cells.len() > 3 {
    v(0.5em)
    grid(columns: (1fr, 1fr), column-gutter: 1.2em, row-gutter: 0.75em, ..cells)
  } else if cells.len() > 0 {
    v(0.5em)
    cells.join(h(1em) + text(fill: hair)[|] + h(1em))
  }
  #v(0.45em)
  #line(length: 100%, stroke: 0.5pt + hair)
]

#let thread(body) = block(
  width: 100%,
  above: 1.3em,
  below: 1.6em,
  breakable: true,
  inset: (left: thread-gap, top: 0.2em, bottom: 0.3em),
  stroke: (left: 0.8pt + star-blue.lighten(62%)),
)[
  #in-thread.update(true)
  #body
  #in-thread.update(false)
]

#let review-sections = (
  overall: "总体评价",
  syllabus: "课程内容",
  teaching: "授课与学习体验",
  workload: "作业、实验与工作量",
  grading: "考核方式与给分体验",
  advice: "学习与复习建议",
  resources: "推荐资源",
  extra: "其他补充",
)

#let review(
  author,
  term: none,
  teacher: none,
  campus: none,
  identity: none,
  source: none,
  scores: (:),
  overall: none,
  syllabus: none,
  teaching: none,
  workload: none,
  grading: none,
  advice: none,
  resources: none,
  extra: none,
) = {
  post-head(
    [课程评价],
    author,
    (([修读学期], term), ([任课教师], teacher), ([教学班 / 校区], campus), ([成绩], identity)),
    source: source,
  )
  score-panel(scores)
  thread(sections(3, review-sections.pairs(), (
    overall: overall,
    syllabus: syllabus,
    teaching: teaching,
    workload: workload,
    grading: grading,
    advice: advice,
    resources: resources,
    extra: extra,
  )))
}

#let post(author, term: none, teacher: none, grade: none, source: none, body) = {
  post-head([经验帖], author, (([修读学期], term), ([授课教师], teacher), ([最终成绩], grade)), source: source)
  thread(body)
}

#let week-plan(..items) = {
  let rows = items.pos()
  set par(justify: false)
  grid(
    columns: (auto, 1fr),
    inset: (x: 0pt, y: 0.62em),
    align: (left + top, left + top),
    stroke: (x, y) => (
      top: if y == 0 { 0.8pt + star-blue } else { 0.5pt + hair },
      bottom: if y == rows.len() - 1 { 0.5pt + hair },
    ),
    ..rows.map(r => (text(weight: "bold", fill: star-blue, size: 10pt, r.at(0)) + h(1.5em), r.at(1))).flatten(),
  )
}

#let steps(..items) = {
  let rows = items.pos()
  set par(justify: false)
  grid(
    columns: (auto, 1fr),
    column-gutter: 0.9em,
    row-gutter: 0.95em,
    align: (center + top, left + top),
    ..rows.enumerate().map(((i, r)) => (
      box(width: 18pt, height: 18pt, radius: 9pt, stroke: 0.9pt + star-blue, align(
        center + horizon,
        text(size: 9pt, weight: "bold", fill: star-blue, str(i + 1)),
      )),
      [#text(weight: "bold", fill: ink, r.at(0))#linebreak()#text(fill: ink.lighten(15%), r.at(1))],
    )).flatten(),
  )
}

#let facts(columns: 3, ..items) = {
  set par(justify: false, leading: 0.65em)
  block(above: 1.2em, below: 1.4em, breakable: false, grid(
    columns: (1fr,) * columns,
    column-gutter: 12pt,
    row-gutter: 12pt,
    ..items.pos().map(r => block(width: 100%, inset: (top: 7pt), stroke: (top: 0.8pt + star-blue))[
      #text(size: 8.5pt, fill: ink-soft, r.at(0))
      #v(-0.35em)
      #text(size: 11.5pt, weight: "bold", fill: ink, r.at(1))
    ]),
  ))
}

#let choices(label: [难度], ..items) = {
  let rows = items.pos()
  set par(justify: false)
  block(above: 1.2em, below: 1.4em, grid(
    columns: (1fr,),
    inset: (x: 0pt, y: 0.7em),
    stroke: (x, y) => (
      top: if y == 0 { 0.8pt + star-blue } else { 0.5pt + hair },
      bottom: if y == rows.len() - 1 { 0.5pt + hair },
    ),
    ..rows.map(r => [
      #text(weight: "bold", fill: ink, r.at(0))
      #if r.at(1) != none {
        h(1fr)
        text(size: 8.5pt, fill: ink-soft, label)
        h(0.5em)
        star-meter(r.at(1))
      }
      #if r.len() > 2 {
        linebreak()
        text(size: 10pt, fill: ink.lighten(20%), r.at(2))
      }
    ]),
  ))
}

#let pros-cons(pros: (), cons: (), pros-title: [值得期待], cons-title: [需要留意]) = {
  let column(title, items, color, mark) = block(width: 100%, inset: (top: 8pt), stroke: (top: 1.4pt + color))[
    #kicker(fill: color, title)
    #v(0.2em)
    #set par(justify: false)
    #grid(
      columns: (auto, 1fr),
      column-gutter: 0.6em,
      row-gutter: 0.75em,
      ..items.map(it => (text(weight: "bold", fill: color, mark), text(size: 10.5pt, it))).flatten(),
    )
  ]
  block(above: 1.3em, below: 1.5em, breakable: false, grid(
    columns: (1fr, 1fr),
    column-gutter: 18pt,
    column(pros-title, pros, star-blue, [+]),
    column(cons-title, cons, rust, [–]),
  ))
}

#let callout(title, body, fill, color, marker) = block(
  width: 100%,
  above: 1.5em,
  below: 1.5em,
  breakable: true,
  inset: (x: 1.2em, top: 0.95em, bottom: 1em),
  radius: 3pt,
  fill: fill,
)[
  #sparkle(size: 8pt, fill: marker) #h(0.25em) #kicker(fill: color, title)
  #v(0.15em)
  #set list(marker: sparkle(size: 6pt, fill: marker), spacing: 0.95em)
  #set text(size: 10.5pt)
  #body
]

#let tips(title: [心得 · TIPS], body) = callout(title, body, rgb("#FBF5E6"), gold.darken(42%), gold)

#let warn(title: [避坑 · 注意], body) = callout(title, body, rgb("#FBEEE9"), rust.darken(10%), rust)

#let note(title: [编者按], body) = block(
  width: 100%,
  above: 1.4em,
  below: 1.4em,
  inset: (y: 0.75em),
  stroke: (top: 0.5pt + hair, bottom: 0.5pt + hair),
)[
  #kicker(fill: ink-soft, title)#h(0.9em)#text(size: 10pt, fill: ink-soft, body)
]

#let pull(by: none, body) = block(
  width: 100%,
  above: 1.6em,
  below: 1.6em,
  inset: (left: 1.1em, y: 0.2em),
  stroke: (left: 2.4pt + gold),
)[
  #set par(justify: false, leading: 0.8em)
  #text(size: 13pt, weight: "bold", fill: star-blue, body)
  #if by != none {
    linebreak()
    text(size: 8.5pt, fill: ink-soft)[—— #by]
  }
]

#let qa(question, answer) = {
  let mark(letter, color) = box(width: 15pt, text(size: 11pt, weight: "bold", fill: color, letter))
  block(above: 1.2em, below: 1.2em, breakable: false, grid(
    columns: (auto, 1fr),
    row-gutter: 0.6em,
    mark([Q], star-blue), text(weight: "bold", fill: ink, question),
    mark([A], gold.darken(15%)), text(fill: ink.lighten(10%), answer),
  ))
}

#let res-tag(id) = box(
  inset: (x: 0.4em),
  outset: (y: 0.22em),
  radius: 2pt,
  stroke: 0.5pt + star-blue.lighten(45%),
  text(size: 0.8em, fill: star-blue, weight: "bold")[附 #id],
)

#let res(id) = context {
  let target = label("res-" + id)
  if query(target).len() > 0 { link(target, res-tag(id)) } else { res-tag(id) }
}

#let ruled(columns, align, header, cells, row-pad: 0.62em) = {
  set par(justify: false, leading: 0.65em)
  let last = calc.quo(cells.len(), header.len())
  grid(
    columns: columns,
    align: align,
    inset: (x: 6pt, y: row-pad),
    stroke: (x, y) => (
      top: if y == 0 { 1pt + star-blue } else if y > 1 { 0.5pt + hair },
      bottom: if y == 0 { 0.5pt + star-blue.lighten(40%) } else if y == last { 0.8pt + star-blue },
    ),
    grid.header(repeat: true, ..header.map(cell => grid.cell(breakable: false, kicker(cell)))),
    ..cells.map(cell => grid.cell(breakable: false, cell)),
  )
}

#let ruled-table(columns: (), align: left + horizon, header: (), row-pad: 0.62em, ..cells) = ruled(columns, align, header, cells.pos(), row-pad: row-pad)

#let short-link-label(url) = {
  if url.contains("cc98.org") { [CC98 原帖] }
  else if url.contains("pan.zju.edu.cn") { [浙大云盘] }
  else if url.contains("pan.baidu.com") { [百度网盘] }
  else if url.contains("pan.quark.cn") { [夸克网盘] }
  else if url.contains("feishu.cn") { [飞书文档] }
  else if url.contains("yuque.com") { [语雀笔记] }
  else if url.contains("bilibili.com") { [B站视频] }
  else if url.contains("github.io") or url.contains("zjuerlh.top") { [个人笔记站] }
  else if url.contains("github.com") { [GitHub] }
  else { [打开链接] }
}

#let res-list(columns: (auto, 2.6fr, auto, auto), row-pad: 0.52em, ..items) = ruled(
  columns,
  (left + horizon, left + horizon, left + horizon, center + horizon),
  ([编号], [资料名称], [作者], [链接]),
  items.pos().map(r => (
    res(r.at(0)),
    text(weight: "bold", r.at(1)),
    r.at(2),
    {
      let target = r.at(3, default: none)
      if target == none or target == [] {
        []
      } else if type(target) == str and (target.starts-with("http://") or target.starts-with("https://")) {
        link(target, text(size: 0.88em, fill: star-blue, underline(short-link-label(target))))
      } else if type(target) == str {
        link(target, text(fill: star-blue, target))
      } else {
        target
      }
    },
  )).flatten(),
  row-pad: row-pad,
)

#let res-index(course: none, course-key: none, row-pad: 0.42em, ..items) = {
  if course != none {
    block(above: 1.15em, below: 0.42em, sticky: true)[
      #sparkle(size: 9pt, fill: star-blue) #h(0.3em)
      #text(size: 11.5pt, weight: "bold", fill: star-blue, course)
      #if course-key != none {
        h(1fr)
        context if query(label(course-key)).len() > 0 {
          link(label(course-key), text(size: 8.5pt, fill: ink-soft)[← 回到正文])
        }
      }
    ]
  }
  ruled(
    (auto, 2.35fr, auto, auto, 1.25fr, auto),
    (left + horizon, left + horizon, center + horizon, center + horizon, center + horizon, center + horizon),
    ([编号], [资料名称], [类型], [年份], [提供者], [链接]),
    items.pos().map(r => (
      [#res-tag(r.at(0))#label("res-" + r.at(0))],
      text(weight: "bold", r.at(1)),
      text(size: 0.90em, r.at(2)),
      text(size: 0.88em, r.at(3)),
      text(size: 0.85em, r.at(4)),
      {
        let target = r.at(5, default: none)
        if type(target) == str and (target.starts-with("http://") or target.starts-with("https://")) {
          link(target, text(size: 0.85em, fill: star-blue, underline(short-link-label(target))))
        } else {
          text(size: 0.85em, fill: ink-soft, target)
        }
      },
    )).flatten(),
    row-pad: row-pad,
  )
}

#let chip(body, on: true) = box(
  inset: (x: 0.7em),
  outset: (y: 0.32em),
  radius: 5em,
  fill: if on { star-blue } else { white },
  stroke: if on { none } else { 0.5pt + hair },
  text(size: 0.85em, weight: if on { "bold" } else { "regular" }, fill: if on { white } else { ink-soft.lighten(30%) }, body),
)

#let profile-table(title, counts, rows) = {
  set par(leading: 0.65em, justify: false)
  table(
    columns: (auto, 1fr),
    stroke: none,
    align: left + horizon,
    inset: (x: 12pt, y: 10pt),
    fill: (x, y) => if y == 0 { star-blue } else if calc.even(y) { paper-tint } else { white },
    table.header(table.cell(colspan: 2, grid(
      columns: (1fr, auto),
      align: (left + horizon, right + horizon),
      text(fill: white, weight: "bold", size: 1.1em)[#sparkle(size: 0.75em) #h(0.2em) #title],
      text(size: 0.85em, fill: white.transparentize(12%), counts),
    ))),
    ..rows.filter(r => filled(r.at(1))).map(r => (key(r.at(0)), r.at(1))).flatten(),
  )
}

#let all-grades = ("大一", "大二", "大三", "大四", "研究生及其他")

#let share-card(majors: none, grades: (), topics: (), author: none, source: none, subtitle: [学习与备考经验分享]) = profile-table(
  [分享档案 / PROFILE],
  subtitle,
  (
    ([适用专业 / 方向], majors),
    ([适用年级], if grades == "不限" {
      all-grades.map(g => chip(g)).join(h(0.45em))
    } else if grades.len() > 0 {
      all-grades.map(g => chip(g, on: g in grades)).join(h(0.45em))
    }),
    ([分享主题], if topics.len() > 0 { topics.map(t => tag(t)).join(h(0.5em)) }),
    ([署名与背景], author),
    ([稿件来源], source),
  ),
)

#let share-sections = (
  background: "个人背景与分享主题",
  direction: "专业认知与方向选择",
  plan: "培养方案与学习规划",
  method: "学习方法与实践经验",
  pitfalls: "踩坑经历与建议",
  extra: "其他",
  resources: "推荐资源与相关链接",
)

#let share-body(
  background: none,
  direction: none,
  plan: none,
  method: none,
  pitfalls: none,
  extra: none,
  resources: none,
) = sections(2, share-sections.pairs(), (
  background: background,
  direction: direction,
  plan: plan,
  method: method,
  pitfalls: pitfalls,
  extra: extra,
  resources: resources,
))

#let exchange-pass(
  program: none,
  dest: none,
  school: none,
  origin: [杭州],
  origin-school: [浙江大学],
  kind: none,
  period: none,
  channel: none,
  site: none,
  author: none,
  source: none,
) = {
  set par(leading: 0.6em, spacing: 0.6em, justify: false)
  let stop(city, name, side) = align(side)[
    #text(size: 21pt, weight: "bold", fill: star-blue, city)
    #v(-0.55em)
    #text(size: 9pt, fill: ink-soft, name)
  ]
  let slot(label, value) = if filled(value) {
    ([#text(size: 7.5pt, fill: ink-soft, tracking: 0.08em, label) \ #text(size: 10pt, weight: "bold", fill: ink, value)],)
  } else { () }
  let slots = slot([项目时间], period) + slot([申请渠道], channel) + slot([项目官网], site)
  block(width: 100%, radius: 8pt, clip: true, stroke: 0.8pt + star-blue.lighten(55%), breakable: false, grid(
    columns: (1fr, 124pt),
    inset: (x: 18pt, y: 16pt),
    fill: (x, y) => if x == 1 { star-blue },
    stroke: (x, y) => if x == 1 { (left: (paint: white, thickness: 1.4pt, dash: (3pt, 3pt))) },
    align: (left + top, left + horizon),
    [
      #kicker[交 流 登 机 牌 · BOARDING PASS]
      #v(0.35em)
      #text(size: 13pt, weight: "bold", fill: ink, program)
      #v(0.9em)
      #grid(
        columns: (auto, 1fr, auto),
        column-gutter: 12pt,
        align: horizon,
        stop(origin, origin-school, left),
        box(width: 100%, {
          line(length: 100%, stroke: (paint: star-blue.lighten(45%), thickness: 0.9pt, dash: (2pt, 3pt)))
          place(center + horizon, box(fill: white, inset: (x: 5pt), sparkle(size: 13pt)))
        }),
        stop(dest, school, right),
      )
      #if slots.len() > 0 {
        v(0.9em)
        line(length: 100%, stroke: 0.5pt + hair)
        v(0.5em)
        grid(columns: (1fr,) * slots.len(), column-gutter: 12pt, ..slots)
      }
    ],
    [
      #set text(fill: white)
      #show link: it => underline(text(fill: white, it))
      #text(size: 7.5pt, fill: white.transparentize(25%), tracking: 0.1em)[项目类别]
      #v(-0.2em)
      #text(size: 15pt, weight: "bold", kind)
      #v(0.7em)
      #text(size: 7.5pt, fill: white.transparentize(25%), tracking: 0.1em)[分享者]
      #v(-0.2em)
      #text(size: 10pt, weight: "bold", author)
      #if filled(source) {
        v(0.7em)
        text(size: 7.5pt, fill: white.transparentize(25%), tracking: 0.1em)[稿件来源]
        v(-0.2em)
        text(size: 9pt, source)
      }
    ],
  ))
}

#let exchange-sections = (
  intro: "项目简介",
  apply: "申请条件与时间线",
  prepare: "行前准备",
  study: "课程学习与学分认定",
  life: "生活体验与费用",
  gains: "收获与建议",
  links: "官方链接与其他资源",
)

#let exchange-body(
  intro: none,
  apply: none,
  prepare: none,
  study: none,
  life: none,
  gains: none,
  links: none,
) = sections(2, exchange-sections.pairs(), (
  intro: intro,
  apply: apply,
  prepare: prepare,
  study: study,
  life: life,
  gains: gains,
  links: links,
))

#let timeline(..items) = {
  set par(justify: false)
  block(above: 1.2em, below: 1.2em, grid(
    columns: (auto, 1fr),
    column-gutter: 14pt,
    align: (right + top, left + top),
    ..items.pos().map(r => (
      pad(top: 0.05em, text(size: 9.5pt, weight: "bold", fill: star-blue, r.at(0))),
      block(width: 100%, inset: (left: 14pt, bottom: 1.1em), stroke: (left: 1pt + star-blue.lighten(62%)))[
        #place(left, dx: -14pt - 4pt, dy: 2pt, circle(radius: 3.5pt, fill: gold, stroke: 1pt + white))
        #r.at(1)
      ],
    )).flatten(),
  ))
}

#let cost-table(unit: [元], ..items) = {
  let rows = items.pos()
  let most = calc.max(..rows.map(r => r.at(1)))
  let total = rows.map(r => r.at(1)).sum()
  set par(justify: false)
  block(above: 1.2em, below: 1.2em, breakable: false, grid(
    columns: (auto, 1fr, auto),
    inset: (x, y) => (left: if x == 0 { 0pt } else { 14pt }, y: 0.6em),
    align: (left + horizon, left + horizon, right + horizon),
    stroke: (x, y) => (top: if y == 0 { 0.8pt + star-blue } else { 0.5pt + hair }),
    ..rows.map(r => (
      text(size: 10pt, weight: "bold", fill: ink, r.at(0)),
      [
        #box(width: r.at(1) / most * 62%, height: 7pt, radius: 3.5pt, fill: star-blue.lighten(45%))
        #h(0.6em)
        #text(size: 8.5pt, fill: ink-soft, r.at(2, default: none))
      ],
      text(size: 10pt, fill: ink)[#r.at(1)],
    )).flatten(),
    text(size: 10pt, weight: "bold", fill: star-blue)[合计],
    [],
    text(size: 12pt, weight: "bold", fill: star-blue)[#total #text(size: 8.5pt, weight: "regular", fill: ink-soft, unit)],
  ))
}

#let roadmap(..items) = {
  let rows = items.pos()
  set par(justify: false, leading: 0.9em)
  block(above: 1.2em, below: 1.2em, grid(
    columns: (auto, 1fr),
    column-gutter: 0pt,
    align: (left + top, left + top),
    ..rows.enumerate().map(((i, r)) => (
      box(width: 78pt, inset: (y: 5pt), radius: (left: 4pt), fill: star-blue.lighten(calc.min(60%, i * 12%)), align(center, text(
        size: 9.5pt,
        weight: "bold",
        fill: white,
        r.at(0),
      ))),
      block(
        width: 100%,
        inset: (left: 12pt, top: 4pt, bottom: 12pt),
        stroke: (left: 1.6pt + star-blue.lighten(calc.min(60%, i * 12%))),
        r.at(1).map(c => box(
          inset: (x: 0.6em),
          outset: (y: 0.3em),
          radius: 3pt,
          fill: paper-tint,
          text(size: 9.5pt, fill: ink, c),
        )).join(h(0.5em)),
      ),
    )).flatten(),
  ))
}

#let photo(body, caption: none) = block(width: 100%, above: 1.3em, below: 1.3em, breakable: false, align(center)[
  #block(radius: 5pt, clip: true, stroke: 0.5pt + hair, body)
  #if caption != none {
    v(-0.3em)
    text(size: 9pt, fill: ink-soft)[#sparkle(size: 6pt) #h(0.2em) #caption]
  }
])

#let link-list(..items) = {
  set par(justify: false)
  block(above: 1.1em, below: 1.1em, grid(
    columns: (auto, 1fr),
    column-gutter: 8pt,
    row-gutter: 0.95em,
    align: (left + top, left + top),
    ..items.pos().map(r => (
      sparkle(size: 7pt, fill: gold),
      [
        #text(weight: "bold", fill: ink, r.at(0))
        #if filled(r.at(2, default: none)) { text(size: 9.5pt, fill: ink-soft)[　#r.at(2)] }
        #if filled(r.at(1, default: none)) {
          linebreak()
          text(size: 9pt, fill: star-blue, link(r.at(1)))
        }
      ],
    )).flatten(),
  ))
}

// ===========================================================================
// Unified Data Generator Extensions (added by export_typst.py)
// ===========================================================================

#let review-free(
  author,
  term: none,
  teacher: none,
  campus: none,
  grade: none,
  source: none,
  scores: (:),
  body,
) = {
  post-head(
    [课程评价],
    author,
    (([修读学期], term), ([任课教师], teacher), ([教学班 / 校区], campus), ([成绩], grade)),
    source: source,
  )
  score-panel(scores)
  thread(body)
}

#let exp-item(body) = block(
  width: 100%,
  above: 1.25em,
  below: 0.72em,
  sticky: true,
  inset: (left: 0.65em, right: 0.5em, y: 0.3em),
  radius: 2pt,
  fill: paper-tint,
  stroke: (left: 2pt + gold),
  {
    set par(justify: false, leading: 0.7em)
    text(size: 10.5pt, fill: ink, body)
  },
)

#let sub-label(body) = block(
  width: 100%,
  above: 0.95em,
  below: 0.4em,
  sticky: true,
  text(size: 10.8pt, weight: "bold", fill: star-blue, body),
)

#let compact-course-meta(code: "—", credit: "—", term: "—", category: "—", files: 0) = block(
  width: 100%,
  above: 0.22em,
  below: 0.48em,
  sticky: true,
  inset: (x: 0.65em, y: 0.38em),
  radius: 3pt,
  fill: paper-tint,
  stroke: (left: 2pt + star-blue.lighten(30%)),
  {
    set par(justify: false, leading: 0.72em)
    set text(size: 8.6pt, fill: ink-soft)
    let gap = h(0.9em)
    box[课号：#text(fill: ink, weight: "medium", code)]
    gap
    box[学分：#text(fill: ink, credit)]
    gap
    box[学期：#text(fill: ink, term)]
    gap
    box[性质：#text(fill: ink, category)]
    gap
    box[收录资料：#text(fill: star-blue, weight: "bold")[#files 份]]
  },
)
