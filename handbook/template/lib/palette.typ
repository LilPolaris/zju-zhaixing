#let star-blue = rgb("#1F3F8F")
#let night = rgb("#0B1A45")
#let gold = rgb("#E3A72F")
#let rust = rgb("#C4573A")
#let ink = rgb("#1B2233")
#let ink-soft = rgb("#6A7389")
#let hair = rgb("#D5DAE6")
#let paper-tint = rgb("#F4F6FB")

#let cat = (
  course: (name: "专业课程", color: rgb("#F2C14E")),
  study: (name: "专业学习", color: rgb("#62C6F2")),
  exchange: (name: "对外交流经验", color: rgb("#6FDDB0")),
)

#let in-thread = state("star-in-thread", false)
#let part-accent = state("star-part-accent", gold)
#let thread-gap = 17pt
#let part-kind = state("star-part-kind", "课程")
