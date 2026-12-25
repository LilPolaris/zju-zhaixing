#import "/lib/star.typ": *

= 前言

#set text(size: 12pt)
#v(1.5em)

#block(
  width: 100%, inset: (left: 2em, y: 0.6em),
  stroke: (left: 0.5pt + star-blue.lighten(50%)),
  [
    #place(top + left, dx: -2em - 2pt, dy: -0.6em - 2pt, circle(radius: 2pt, fill: gold))
    #place(bottom + left, dx: -2em - 2pt, dy: 0.6em + 2pt, circle(radius: 2pt, fill: gold))
    #set par(leading: 1.12em, spacing: 1.6em, first-line-indent: (amount: 2em, all: true))
    #par(first-line-indent: 0pt)[#text(size: 1.3em, weight: "bold", fill: star-blue)[同学您好：]]

    夜航的人，最先学会的是看星。没有海图的年代，水手靠一代代口耳相传的歌诀辨认方位。那些歌诀粗糙、零散，有的甚至彼此矛盾，却不知救过多少条船。

    求是园里也流传着这样的歌诀。它们散落在论坛沉底的旧帖里，藏在学长学姐传下来的压缩包中，写在某本二手教材的页边——“这一章必考”“这位老师爱问为什么”“实验报告别拖到最后一晚”。只言片语，却都是拿一个个长夜换来的。可惜帖子会沉，链接会失效，一届人毕业，一届人的心得也就跟着散了；后来者站在同一片夜空下，仍要从头摸索。

    《摘星手册》想做的，便是把这些散落的星光收拢起来，绘成一张可以流传的图。全书按*专业课程*、*公共课程*、*学习与备考*、*对外交流*四个板块编排，沿着近几届培养方案逐门搜集前人的心得：课怎样上，作业怎样做，考试怎样考，有哪些资料可用，又有哪些弯路不必再走。各门课程的公开外链既随正文列于「本课资料」，又在附录 A 汇总成总索引，点击编号即可双向跳转；附录 B 完整记录了每篇评价与分享的出处并向各位贡献者致谢。

    这本手册不敢自称完备。有的课程所得尚少，有的说法已隔数年，疏漏与过时之处在所难免；编者所能担保的，只是每一条都出自真正修过这门课的人。读后若有所得，盼你日后也添上一笔；若发现错处，更盼你不吝指正。一张星图，本就该由一代人接着一代人画下去。

    长夜未央，群星在天。愿它陪你走过那些挑灯的夜晚，也愿你终有一日，成为别人抬头时望见的那一颗。
  ],
)

#v(1fr)

#align(right)[
  #stack(
    spacing: 1em,
    text(size: 1.05em, weight: "bold")[生物医学工程与仪器科学学院],
    text(size: 1.05em, weight: "bold", fill: star-blue)[《摘星手册》编写组],
    text(fill: gray)[2026年12月],
  )
]
