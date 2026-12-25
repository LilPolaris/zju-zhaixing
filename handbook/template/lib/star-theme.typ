#import "@preview/hydra:0.6.2": hydra
#import "../book_local/bookly-helper.typ": *
#import "../book_local/bookly-defaults.typ": *
#import "palette.typ": *
#import "sky.typ": *

#let band-stars = (
  (52%, 30%, 5pt, false),
  (60%, 52%, 9pt, true),
  (69%, 36%, 5pt, false),
  (77%, 58%, 6pt, false),
  (86%, 30%, 11pt, true),
  (93%, 55%, 5pt, false),
  (44%, 70%, 4pt, false),
  (72%, 80%, 4pt, false),
  (96%, 20%, 4pt, false),
  (57%, 14%, 3pt, false),
  (81%, 12%, 3pt, false),
)
#let band-links = ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5))

#let slim-stars = (
  (30%, 40%, 4pt, false),
  (42%, 62%, 6pt, true),
  (55%, 30%, 4pt, false),
  (66%, 60%, 4pt, false),
  (20%, 70%, 3pt, false),
)
#let slim-links = ((0, 1), (1, 2), (2, 3))

#let pad2(n) = if n < 10 { "0" + str(n) } else { str(n) }

#let thread-node = box(width: 12pt, height: 12pt, {
  place(center + horizon, circle(radius: 6pt, fill: white))
  place(center + horizon, sparkle(size: 11pt, fill: star-blue))
})

#let title-pill(body, fill: star-blue, star: gold, size: 1.4em, inset-x: 1.15em) = block(
  width: auto,
  inset: (x: inset-x, y: 0.58em),
  radius: 1.35em,
  stroke: none,
  fill: fill,
)[
  #set align(left)
  #set par(leading: 0.75em, justify: false)
  #text(size: size, fill: white)[#sparkle(size: 0.7em, fill: star) #h(0.15em) #body]
]

#let star-theme(colors: default-colors, it) = {
  states.theme.update("modern")

  let band = gradient.linear(
    dir: ltr,
    (colors.primary.darken(10%), 0%),
    (colors.primary, 35%),
    (colors.primary.lighten(22%), 72%),
    (colors.primary.lighten(40%), 100%),
  )

  // Suppress bookmarks for deep leaf subsections (e.g. 总体评价/课程内容)
  show heading.where(depth: 3): set heading(bookmarked: false)
  show heading.where(depth: 4): set heading(bookmarked: false)

  show heading.where(depth: 1): it => context {
    if not it.outlined and it.label != <toc-heading> { return none }
    set text(size: 1.4 * text-size, weight: "bold")
    reset-counters
    counter("star-post").update(0)

    let kind = if states.isappendix.get() {
      states.localization.get().appendix
    } else {
      part-kind.get()
    }

    if it.numbering != none {
      place(top, dx: -16%, dy: -11%)[
        #fullwidth[#rect(fill: band, width: 132%, height: 35%, inset: 0pt, stroke: none)[
          #starfield(band-stars, links: band-links)
        ]]
      ]
      let group = {
        let ms = query(selector(<course-group-mark>).before(it.location()))
        if ms.len() > 0 { ms.last().value } else { none }
      }
      if group != none {
        place(top + left, dx: 1.2em, dy: 1.2em, text(size: 0.75em, fill: white.transparentize(25%), tracking: 0.18em, group))
      }
      place(top, dy: 10%)[
        #text(size: 2.5em, fill: white)[#kind #numbering(states.num-heading.get(), strip-zeros(counter(heading).get()).first())]
      ]
      let pill-star = if states.isappendix.get() { gold } else { part-accent.get() }
      layout(avail => {
        let em-pt = 1.4 * text-size
        let natural-w = measure(text(size: 1.4em)[#sparkle(size: 0.7em, fill: pill-star) #h(0.15em) #it.body]).width
        let max-inner-default = avail.width - 2.3 * em-pt
        let max-inner-compact = avail.width - 1.9 * em-pt
        let pill = if natural-w <= max-inner-default {
          title-pill(it.body, fill: colors.primary, star: pill-star)
        } else if natural-w <= max-inner-compact * 1.32 {
          let scaled = calc.max(1.05em, 1.4em * (max-inner-compact / natural-w) * 0.985)
          title-pill(it.body, fill: colors.primary, star: pill-star, size: scaled, inset-x: 0.95em)
        } else {
          title-pill(it.body, fill: colors.primary, star: pill-star)
        }
        place(right, dy: avail.height * 0.2275, pill)
        let h = measure(width: avail.width, pill).height
        let extra-h = calc.max(0pt, h - 32pt)
        v(15em + extra-h)
      })
    } else {
      place(top, dx: -16%, dy: -11%)[
        #fullwidth[#rect(fill: band, width: 132%, height: 10%, inset: 0pt, stroke: none)[
          #starfield(slim-stars, links: slim-links)
        ]]
      ]
      place(top + right, dy: -2.25%, title-pill(it.body, fill: colors.primary))
      v(3em)
    }
  }

  show heading.where(depth: 2): it => {
    if not it.outlined { return none }
    block(above: 2.6em, below: 1.3em, sticky: true)[
      #set text(size: 15pt, weight: "bold", fill: ink)
      #if it.numbering != none {
        text(counter(heading).display(), fill: colors.primary)
        h(0.4em)
      }
      #it.body
      #v(-0.55em)
      #line(stroke: 0.6pt + colors.primary, length: 100%)
      #place(dy: -0.9pt, line(stroke: 2.4pt + gold, length: 2.4em))
    ]
  }

  show heading.where(depth: 3): it => context {
    if not it.outlined { return none }
    let threaded = in-thread.get()
    block(above: 1.9em, below: 1em, sticky: true)[
      #if threaded { place(left, dx: -thread-gap - 6pt, dy: 0.5pt, thread-node) }
      #text(size: 12pt, weight: "bold", fill: colors.primary, it.body)
    ]
  }

  show heading.where(depth: 4): it => {
    if not it.outlined { return none }
    block(above: 1.35em, below: 0.85em, sticky: true)[
      #text(size: 11.2pt, weight: "bold", fill: colors.primary, it.body)
    ]
  }

  show table.cell.where(y: 0): set text(weight: "bold", fill: white)
  set table(
    fill: (_, y) => if y == 0 { colors.primary } else if calc.odd(y) { colors.secondary.lighten(60%) },
    stroke: none,
  )

  set footnote.entry(separator: line(length: 30% + 0pt, stroke: 0.75pt + colors.primary))
  show ref: set text(fill: colors.primary)
  show link: it => if type(it.dest) == str { text(fill: colors.primary, it) } else { it }

  set outline.entry(fill: box(width: 1fr, repeat(gap: 0.25em)[.]))
  show outline.entry: it => {
    show linebreak: none
    if it.element.func() == heading {
      let number = it.prefix()
      let item = none
      let d = it.element.depth
      if d == 1 {
        block(above: 1.25em, below: 0em)
        v(0.5em)
        item = [#text([*#number*], fill: colors.primary) *#it.inner()*]
      } else if d == 2 {
        block(above: 1em, below: 0em)
        item = [#h(1em) #text([#number], fill: colors.primary) #it.inner()]
      } else {
        block(above: 1em, below: 0em)
        item = [#h(2em) #text([#number], fill: colors.primary) #it.inner()]
      }
      link(it.element.location(), item)
    } else {
      it
    }
  }

  let page-header = context {
    let cur-page = here().page()
    let h1-all = query(selector(heading.where(depth: 1, outlined: true)).or(<toc-heading>))
    // Skip header on pages where a top-level chapter or TOC starts
    if h1-all.any(h => h.location().page() == cur-page) { return none }
    let h1-before = h1-all.filter(h => h.location().page() <= cur-page)
    if h1-before.len() == 0 { return none }
    let cur-h1 = h1-before.last()

    let render-head(it) = {
      show linebreak: []
      if it.numbering != none {
        numbering(it.numbering, ..counter(heading).at(it.location())) + " " + it.body
      } else {
        it.body
      }
    }

    let cur-logic = counter(page).get().first()
    show: fullwidth
    set text(style: "italic", fill: colors.header, size: 11pt)
    set par(leading: 0.65em, justify: false)

    layout(avail => {
      let raw-head = render-head(cur-h1)
      let w = measure(raw-head).width
      let head-el = if w > avail.width * 0.74 {
        box(width: avail.width * 0.74, text(size: 9.2pt, raw-head))
      } else {
        raw-head
      }
      if calc.odd(cur-logic) {
        grid(
          columns: (1fr, auto, auto),
          column-gutter: 0.45em,
          align: (right + horizon, center + horizon, right + horizon),
          box(width: 100%, clip: false, place(right + horizon, line(length: 100% + 16%, stroke: 0.5pt + colors.primary))),
          circle(fill: gold, stroke: none, radius: 0.25em),
          head-el,
        )
      } else {
        grid(
          columns: (auto, auto, 1fr),
          column-gutter: 0.45em,
          align: (left + horizon, center + horizon, left + horizon),
          head-el,
          circle(fill: gold, stroke: none, radius: 0.25em),
          box(width: 100%, clip: false, place(left + horizon, line(length: 100% + 16%, stroke: 0.5pt + colors.primary))),
        )
      }
    })
  }

  let page-footer = context {
    let cp = counter(page).get().first()
    show: fullwidth
    set text(fill: white, weight: "bold", size: 11pt)
    v(1.5em)
    set align(if calc.odd(cp) { right } else { left })
    box(outset: 6pt, fill: colors.primary, width: 2.35em, height: 100%)[
      #set align(center)
      #counter(page).display()
    ]
  }

  set page(paper: paper-size, header: page-header, footer: page-footer)

  it
}

#let star-part(title, intro: none, accent: gold, seed: 5, columns: 3, kind: "课程", unit: "门课程", groups: none, index-y: 65%) = context {
  states.counter-part.update(i => i + 1)
  part-accent.update(accent)
  part-kind.update(kind)
  counter(heading).update(0)
  set page(header: none, footer: none, numbering: none, background: part-sky(seed: seed))
  pagebreak(weak: true)

  let primary = states.colors.get().primary
  let deep = accent.darken(26%)
  let part-label = [#states.localization.get().part #states.counter-part.display(states.part-numbering.get())]

  [#metadata((title: title, accent: accent, unit: unit))<star-part-mark>]

  place(top + center, dy: 9%)[
    #text(size: 1em, fill: white.transparentize(25%), tracking: 0.5em)[摘 星 手 册]
    #v(0.2em)
    #text(size: 5.4em, fill: white)[*#part-label*]
  ]

  place(top + center, dy: 50.5%)[
    #box(inset: (x: 1.5em, y: 0.75em), stroke: none, radius: 5em, fill: primary)[
      #set text(fill: white, weight: "bold", size: 2.6em)
      #sparkle(size: 0.62em, fill: accent) #h(0.12em) #title
    ]
  ]

  place(top + center, dy: index-y, block(width: 100%)[
    #set align(center)
    #set par(justify: false, leading: 1em)
    #if intro != none {
      block(width: 80%, text(fill: ink-soft, size: 1em, intro))
      v(1em)
    }
    #context {
      let origin = here()
      let index = query(selector(<star-part-mark>).before(origin)).len()
      let courses = query(heading.where(depth: 1, outlined: true).after(origin)).filter(c => (
        c.numbering != none and query(selector(<star-part-mark>).before(c.location())).len() == index
      ))
      if courses.len() > 0 {
        box(width: 60%, grid(
          columns: (1fr, auto, 1fr),
          column-gutter: 0.9em,
          align: horizon,
          line(length: 100%, stroke: 0.5pt + hair),
          text(size: 0.85em, fill: ink-soft, tracking: 0.3em)[本 篇 收 录 · #courses.len() #unit],
          line(length: 100%, stroke: 0.5pt + hair),
        ))
        v(0.7em)
        if groups == none {
          let dense = courses.len() > 10
          grid(
            columns: (1fr,) * columns,
            column-gutter: if dense { 10pt } else { 14pt },
            ..courses.map(c => {
              let loc = c.location()
              link(loc, block(
                width: 100%,
                inset: (x: 2pt, y: if dense { 4.2pt } else { 6.5pt }),
                stroke: (bottom: 0.5pt + hair),
                grid(
                  columns: (auto, 1fr, auto),
                  column-gutter: 5pt,
                  align: (left + horizon, left + horizon, right + horizon),
                  text(size: if dense { 7.6pt } else { 8.5pt }, weight: "bold", fill: deep, pad2(strip-zeros(counter(heading).at(loc)).first())),
                  text(size: if dense { 8.3pt } else { 10.5pt }, weight: "bold", fill: primary, c.body),
                  text(size: if dense { 7.6pt } else { 8.5pt }, fill: ink-soft)[#counter(page).at(loc).first()],
                ),
              ))
            }),
          )
        } else {
          let compact-entry(c) = {
            let loc = c.location()
            link(loc, block(
              width: 100%,
              inset: (x: 2pt, y: 3pt),
              stroke: (bottom: 0.5pt + hair),
              grid(
                columns: (auto, 1fr, auto),
                column-gutter: 6pt,
                align: (left + horizon, left + horizon, right + horizon),
                text(size: 7.5pt, weight: "bold", fill: deep, pad2(strip-zeros(counter(heading).at(loc)).first())),
                text(size: 9pt, weight: "bold", fill: primary, c.body),
                text(size: 7.5pt, fill: ink-soft)[#counter(page).at(loc).first()],
              ),
            ))
          }
          for (gtitle, labels) in groups {
            text(size: 8pt, weight: "bold", fill: deep, tracking: 0.1em, gtitle)
            v(0.15em)
            let entries = ()
            for l in labels {
              let matches = query(label(l))
              if matches.len() > 0 {
                entries.push(compact-entry(matches.first()))
              }
            }
            grid(columns: (1fr,) * columns, column-gutter: 10pt, row-gutter: 2pt, ..entries)
            v(0.45em)
          }
        }
      }
    }
  ])

  show heading: none
  heading(level: 1, numbering: none, outlined: false, bookmarked: true)[#part-label -- #title]

  pagebreak(weak: true)
}

#let star-toc = context {
  pagebreak(weak: true)
  [#heading(level: 1, numbering: none, outlined: false, bookmarked: true, states.localization.get().toc)<toc-heading>]

  let primary = states.colors.get().primary
  let page-of(loc) = {
    let pattern = loc.page-numbering()
    if pattern == none { str(counter(page).at(loc).first()) } else { numbering(pattern, ..counter(page).at(loc)) }
  }
  let dots = box(width: 1fr, inset: (x: 0.5em), repeat(gap: 0.3em, text(fill: hair.darken(12%))[.]))
  let entry(loc, label, title, tone, indent: 0pt, strong: false) = link(loc, block(
    width: 100%,
    above: 0pt,
    below: 0pt,
    inset: (left: indent, y: 0.34em),
    {
      show linebreak: []
      if label != none {
        grid(
          columns: (2.35em, 1fr),
          align: (left + top, left + top),
          text(size: 11.5pt, weight: "bold", fill: tone, label),
          [#text(size: 12pt, weight: if strong { "bold" } else { "regular" }, fill: ink, title)#dots#text(size: 11.5pt, fill: ink-soft, page-of(loc))],
        )
      } else {
        text(size: 12pt, weight: if strong { "bold" } else { "regular" }, fill: ink, title)
        dots
        text(size: 11.5pt, fill: ink-soft, page-of(loc))
      }
    },
  ))
  let group-title(body, first: false) = block(
    above: if first { 0.25em } else { 0.72em },
    below: 0.28em,
    sticky: true,
    width: 100%,
    grid(
      columns: (auto, 1fr),
      column-gutter: 0.9em,
      align: horizon,
      text(size: 10.5pt, weight: "bold", fill: ink-soft, tracking: 0.3em, body),
      line(length: 100%, stroke: 0.5pt + hair),
    ),
  )
  let gap = v(1.05em)

  let marks = query(<star-part-mark>)
  let parts = marks.filter(m => type(m.value) == dictionary)
  let closing = marks.filter(m => type(m.value) != dictionary)
  let chapters = query(heading.where(depth: 1, outlined: true))
  let before(a, b) = query(selector(heading.where(depth: 1, outlined: true)).or(<star-part-mark>).before(b.location())).len() > query(
    selector(heading.where(depth: 1, outlined: true)).or(<star-part-mark>).before(a.location()),
  ).len()

  set par(justify: false, leading: 0.74em, spacing: 0pt)
  v(0.5em)

  let front = if parts.len() > 0 { chapters.filter(c => before(c, parts.first())) } else { () }
  if front.len() > 0 {
    group-title([卷 首], first: true)
    for c in front { entry(c.location(), none, c.body, ink-soft) }
    gap
  }

  for (i, part) in parts.enumerate() {
    let accent = part.value.accent
    let deep = accent.darken(30%)
    let later = if i + 1 < parts.len() { parts.at(i + 1) } else { closing.at(0, default: none) }
    let inside = chapters.filter(c => (
      c.numbering != none and before(part, c) and (later == none or before(c, later))
    ))
    block(width: 100%, above: 0pt, below: 0pt, sticky: true, inset: (bottom: 0.58em), stroke: (bottom: 1.4pt + accent), link(part.location(), {
      box(fill: primary, radius: 5em, inset: (x: 0.8em), outset: (y: 0.36em), {
        sparkle(size: 8pt, fill: accent)
        h(0.3em)
        text(size: 9.5pt, weight: "bold", fill: white, tracking: 0.08em)[PART #(i + 1)]
      })
      h(0.8em)
      text(size: 15pt, weight: "bold", fill: primary, part.value.title)
      h(1fr)
      text(size: 11.5pt, fill: ink-soft)[#page-of(part.location())]
    }))
    block(width: 100%, above: 0.45em, below: 0pt, inset: (left: 0.9em), stroke: (left: 1.4pt + accent), {
      let part-marks = if later == none {
        query(selector(<course-group-mark>).after(part.location()))
      } else {
        query(selector(<course-group-mark>).after(part.location()).before(later.location()))
      }
      let active-marks = part-marks.filter(m => m.value != none)
      if active-marks.len() > 0 {
        let shown = 0
        for (j, mark) in part-marks.enumerate() {
          if mark.value == none { continue }
          let next = if j + 1 < part-marks.len() { part-marks.at(j + 1) } else { none }
          let sel = selector(heading.where(depth: 1, outlined: true)).after(mark.location())
          let group-courses = if next != none {
            query(sel.before(next.location()))
          } else if later != none {
            query(sel.before(later.location()))
          } else {
            query(sel)
          }
          let group-courses = group-courses.filter(c => c.numbering != none and c.outlined)
          if group-courses.len() > 0 {
            let first-c = group-courses.first()
            block(breakable: false, above: if shown == 0 { 0.25em } else { 0.72em }, below: 0pt, width: 100%, {
              group-title(mark.value, first: true)
              entry(first-c.location(), pad2(strip-zeros(counter(heading).at(first-c.location())).first()), first-c.body, deep, indent: 0.4em)
            })
            shown += 1
            for c in group-courses.slice(1) {
              entry(c.location(), pad2(strip-zeros(counter(heading).at(c.location())).first()), c.body, deep, indent: 0.4em)
            }
          }
        }
      } else {
        for c in inside {
          entry(c.location(), pad2(strip-zeros(counter(heading).at(c.location())).first()), c.body, deep, indent: 0.4em)
        }
      }
    })
    gap
  }

  let back = if closing.len() > 0 { chapters.filter(c => before(closing.first(), c)) } else { () }
  let appendices = back.filter(c => c.numbering != none)
  let tail = back.filter(c => c.numbering == none)
  if appendices.len() > 0 {
    group-title[附 录]
    for c in appendices {
      entry(c.location(), numbering(c.numbering, ..counter(heading).at(c.location())), c.body, primary)
    }
  }
  if tail.len() > 0 {
    if appendices.len() > 0 { gap }
    group-title[卷 尾]
    for c in tail {
      entry(c.location(), none, c.body, ink-soft)
    }
  }
}
