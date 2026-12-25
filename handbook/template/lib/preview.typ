#import "../book_local/bookly.typ": *
#import "star.typ": *

#let preview(kind: "课程", accent: gold, body) = {
  show: bookly.with(
    title: "投稿预览",
    fonts: (body: "Noto Serif SC", math: "", raw: ""),
    colors: (primary: star-blue),
    theme: star-theme,
    title-page: [],
    lang: "zh",
  )
  show: main-matter
  states.localization.update(json("../configuration/zhaixing.json"))
  part-kind.update(kind)
  part-accent.update(accent)
  show: body-style
  body
}
