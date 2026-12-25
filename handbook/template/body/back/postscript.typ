#import "/lib/star.typ": *

= 后记

#set text(size: 12pt, fill: ink)
#v(0.9em)

#block(
  width: 100%,
  inset: (left: 2em, y: 0.55em),
  stroke: (left: 0.5pt + star-blue.lighten(50%)),
  [
    #place(top + left, dx: -2em - 2pt, dy: -0.55em - 2pt, circle(radius: 2pt, fill: gold))
    #place(bottom + left, dx: -2em - 2pt, dy: 0.55em + 2pt, circle(radius: 2pt, fill: gold))
    #set par(leading: 0.95em, spacing: 1.22em, first-line-indent: (amount: 2em, all: true))

    #par(first-line-indent: 0pt, leading: 0.82em)[
      #text(size: 1.15em, weight: "bold", fill: star-blue, tracking: 0.06em)[
        参璇玑，似皓月你我银辉生 \
        问北斗，如群山吾辈现威仪
      ]
    ]

    这本《摘星手册》由生物医学工程与仪器科学学院师生共同编写而成，包含课程评价、专业学习与对外交流经验等本科学习阶段可参考的“干货”，亦凝聚了老师们的殷切期许、谆谆教诲与生仪同学们的丰富经验、互助真情。

    这是一盏明灯，一盏汇聚生仪人点点星光的明灯。一门课是否好学、如何学好？专业能力如何培养、怎么精进？对外交流怎么入手、如何规划？这些求学路上在所难免的疑问，或许《摘星手册》就能为你提供明晰的解答与确切的指引。广袤寰宇中，这盏明灯中熠熠闪耀的、来自诸多生仪人的璀璨星光，会是我们摘星路上不可多得的指引。

    这是一份温情，一份凝聚师与生、你共我团结共进精神的温情。以“求是”精神求学，以“创新”精神创造，这是老师们对我们的要求与期许，也是你我生仪人的共同目标。这本《摘星手册》既承载了老师对同学们的期望与关爱，也蕴含生仪人情同手足、互助互爱的深厚情谊。我们，分是闪亮辰星，合是辽阔银河。

    这是一种传承，一种前人栽树后人凉、后人复栽荫后人的传承。半百年的岁月里，生仪学院人才辈出，前人探索成果、获得经验，并传授经验于后人；后人传承经验，合理吸收并继续探索。无数成果在这种“探索、传承、再探索”的继往开来中，生仪人步履不停、节节攀升，扪参历井。而这本《摘星手册》则是这份传承的一种具体体现，一个切实载体。

    特别感谢为此次编写贡献力量的全体师生，他们的分享、总结、期盼，都汇集在这本手册之中。希望这份汇聚万千星光的《摘星手册》能为广大生仪人提供指导与帮助；希望同学们在发现这本手册的不足与疏漏时，能不吝提出宝贵意见，助笔者不断改进；也希望大家能够将这份互助精神坚持、传承，并延续下去。

    #v(0.2em)
    #par(first-line-indent: 0pt, leading: 0.88em)[
      在此祝愿所有生仪学子： \
      #text(weight: "bold", fill: star-blue)[未来可期，长乐未央，所念必至，所愿必成！]
    ]
  ],
)

#v(1fr)

#align(right)[
  #stack(
    spacing: 0.9em,
    text(size: 1.05em, weight: "bold")[生物医学工程与仪器科学学院],
    text(size: 1.05em, weight: "bold", fill: star-blue)[《摘星手册》编写组],
    text(fill: gray)[2026年12月],
  )
]
