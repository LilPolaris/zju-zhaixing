#import "palette.typ": *
#import "sky.typ": *

#let star-cover(
  title: "摘星手册",
  subtitle: "课程学业指导手册（2026版）",
  year: "2026",
  author: "浙江大学生物医学工程与仪器科学学院《摘星手册》编写组",
  series: "生仪学院本科生成长指导系列手册",
  institution: "浙 江 大 学 生 物 医 学 工 程 与 仪 器 科 学 学 院",
  logo: none,
  art: cover-art,
  picture: none,
) = {
  let band(body, size: 1.5em, tracking: 0pt) = box(fill: star-blue, width: 100%, inset: (y: 1em))[
    #set align(center + horizon)
    #text(fill: white, size: size, tracking: tracking)[#strong(delta: 400)[#body]]
  ]

  page(margin: 0pt, header: none, footer: none)[
    #if picture != none {
      place(bottom + left, dy: -3.5%, block(width: 100%, picture))
    } else {
      place(top + left, dy: 35.45%, block(width: 100%, height: 61.55%, clip: true, place(top + left, dy: -57.6%, block(width: 100%, height: 162.47%, art))))
    }
    #band(series, size: 1.45em, tracking: 0.22em)
    #place(top + left, dx: 5.2%, dy: 14.5%, block(width: 89.6%)[
      #line(stroke: 1.5pt + star-blue, length: 100%)
      #v(0.9em)
      #pad(x: 2em, grid(
        columns: (1fr, auto),
        align: (left + bottom, right + top),
        [
          
          #text(size: 4.2em, weight: "bold", fill: ink, tracking: 0.06em)[#title]
          #v(-1.1em)
          #text(size: 1.70em, fill: ink)[#subtitle]
        ],
        text(size: 8.2em, weight: "bold", fill: star-blue.lighten(72%))[#year],
      ))
      #v(1.6em)
      #pad(x: 2em, text(size: 1.3em, fill: ink-soft)[#sparkle(size: 0.7em) #h(0.3em) #author])
      #v(0.6em)
      #line(stroke: 1.5pt + star-blue, length: 100%)
    ])
    #place(bottom + left, band(institution))
  ]

  set page(header: none, footer: none)
  [
    #set align(center)
    #v(30%)
    #text(size: 3em, weight: "bold", fill: ink)[#title]
    #v(-0.6em)
    #text(size: 1.6em)[#subtitle]
    #v(1.2em)
    #box(width: 30%, {
      line(length: 100%, stroke: 0.6pt + star-blue.lighten(50%))
      place(center + horizon, box(fill: white, inset: (x: 6pt), sparkle(size: 10pt)))
    })
    #v(1fr)
    #if logo != none { logo }
    #v(12%)
  ]
}
