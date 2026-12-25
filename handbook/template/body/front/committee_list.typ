#import "/lib/star.typ": *

= 编委名单

#let vice-editors = (
  "龚哲雅", "骆佳静", "任北辰",
  "肖凌强", "章子硕", "郑旭洁",
)

#let editors = (
  "陈舒畅", "陈童瑶", "陈逸恒", "陈子乐",
  "高超然", "郭子涵", "何奕诚", "何梓轩",
  "金展伊", "腊炽", "李长乐", "林亨",
  "刘博涵", "刘铭祺", "刘远超", "柳润恺",
  "牟千语", "裴孝天", "戚祯瑜", "孙铭渟",
  "王歆年", "吴陆锜", "吴依依", "徐海家",
  "徐梁策", "徐奕", "岳浦", "郑然予",
)

#let sec-head(body) = text(weight: "bold", fill: star-blue, size: 0.95em, body)
#let ack-item(who, desc) = stack(
  dir: ttb,
  spacing: 0.55em,
  text(size: 1.05em, weight: "bold", who),
  {
    set par(leading: 0.72em, justify: false)
    text(size: 0.85em, fill: gray.darken(10%), desc)
  },
)

#stack(
  dir: ttb,
  spacing: 1fr,

  block(width: 100%, inset: (top: 1.0em))[
    #grid(
      columns: (1.35fr, 2fr),
      gutter: 2.6em,
      stack(
        dir: ttb,
        spacing: 2.65em,
        stack(
          dir: ttb,
          spacing: 0.85em,
          sec-head[主编],
          text(size: 1.05em, weight: "bold")[张灏],
        ),
        stack(
          dir: ttb,
          spacing: 0.85em,
          sec-head[副主编],
          grid(
            columns: (auto, auto, auto),
            column-gutter: 1.2em,
            row-gutter: 0.78em,
            ..vice-editors.map(name => text(size: 1.05em, weight: "bold", name))
          ),
        ),
        stack(
          dir: ttb,
          spacing: 0.85em,
          sec-head[特别鸣谢],
          stack(
            dir: ttb,
            spacing: 1.45em,
            ack-item([周泓 教授　刘华锋 院长], [悉心指导《摘星手册》编写工作]),
            ack-item([华颖 老师], [提供了宝贵的初始资料支撑与修改意见]),
            stack(
              dir: ttb,
              spacing: 0.52em,
              text(size: 1.05em, weight: "bold")[浙江大学生仪学院],
              text(size: 1.05em, weight: "bold")[全体同学],
            ),
          ),
        ),
        stack(
          dir: ttb,
          spacing: 0.85em,
          sec-head[组织机构],
          stack(
            dir: ttb,
            spacing: 0.52em,
            text(size: 1.05em, weight: "bold")[浙江大学生仪学院],
            text(size: 1.05em, weight: "bold")[学生会],
          ),
        ),
      ),
      stack(
        dir: ttb,
        spacing: 1.05em,
        text(weight: "bold", fill: star-blue, size: 0.95em)[编委 #text(size: 0.86em, weight: "regular", fill: gray.lighten(10%))[（按姓氏首字母排序）]],
        line(length: 100%, stroke: 1pt + star-blue.lighten(80%)),
        box(inset: (top: 10pt))[
          #grid(
            columns: (1fr, 1fr, 1fr, 1fr),
            rows: 3.7em,
            align: left + horizon,
            ..editors.map(name => text(size: 1.05em, weight: "medium", name))
          )
        ],
      ),
    )
  ],

  {
    set par(leading: 0.78em, justify: true)
    grid(
      columns: (1fr, 1fr),
      column-gutter: 38pt,
      stack(
        dir: ttb,
        spacing: 0.95em,
        text(weight: "bold", fill: star-blue, size: 1.05em)[版权声明 / COPYRIGHT],
        line(length: 100%, stroke: 2pt + star-blue),
        stack(
          dir: ttb,
          spacing: 0.9em,
          [1. 本书版权归编委会及贡献者共有，严禁未经授权的商业化使用。],
          [2. #text(fill: star-blue, weight: "bold")[校内限定]：本手册仅供浙大校内传阅，严禁在互联网公开平台传播。],
          [3. 咨询与反馈：如有勘误，请致信 #link("mailto:3240102544@zju.edu.cn")[#underline[3240102544\@zju.edu.cn]]。],
        ),
      ),
      stack(
        dir: ttb,
        spacing: 0.95em,
        text(weight: "bold", fill: star-blue, size: 1.05em)[免责声明 / DISCLAIMER],
        line(length: 100%, stroke: 2pt + star-blue),
        stack(
          dir: ttb,
          spacing: 0.9em,
          [1. 经验具有时效性与主观性，请读者秉持#text(weight: "bold")[“求是”]精神，结合个人实际情况辩证参考。],
          [2. 编委会不对因使用本书信息而产生的法律、经济或学业后果承担责任。],
          [3. 信息保护：如有涉及个人隐私或内容异议，请随时致信上述反馈邮箱联系处理。],
        ),
      ),
    )
  },
)
