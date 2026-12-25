#import "palette.typ": *

#let sparkle(size: 8pt, fill: gold) = {
  let r = size / 2
  let tip(i) = (r + r * calc.cos(i * 90deg), r + r * calc.sin(i * 90deg))
  let waist(i) = (r + r * 0.24 * calc.cos(i * 90deg + 45deg), r + r * 0.24 * calc.sin(i * 90deg + 45deg))
  let lit = fill.lighten(38%)
  let shade = fill.darken(18%)
  box(width: size, height: size, baseline: 50% - 0.37em, {
    for i in range(4) {
      place(top + left, polygon(fill: shade, (r, r), waist(i - 1), tip(i)))
      place(top + left, polygon(fill: lit, (r, r), tip(i), waist(i)))
    }
  })
}

#let rand-seq(n, seed: 7) = {
  let s = seed
  let out = ()
  for i in range(n) {
    s = calc.rem(s * 1103515245 + 12345, 2147483648)
    out.push(calc.rem(calc.quo(s, 4096), 10000) / 10000)
  }
  out
}

#let scatter(n, seed: 3, size: (0.9pt, 3.6pt), keep: (x, y) => 1.0, paint: (x, y) => white) = {
  let r = rand-seq(n * 4, seed: seed)
  for i in range(n) {
    let x = r.at(4 * i)
    let y = r.at(4 * i + 1)
    let s = r.at(4 * i + 2)
    let k = r.at(4 * i + 3)
    if k < keep(x, y) {
      let d = size.at(0) + (size.at(1) - size.at(0)) * s * s * s
      place(top + left, dx: x * 100% - d, dy: y * 100% - d, if d > 2.3pt {
        block(sparkle(size: d * 2.2, fill: paint(x, y)))
      } else {
        box(width: 2 * d, height: 2 * d, align(center + horizon, circle(radius: d / 2, fill: paint(x, y))))
      })
    }
  }
}

#let arc(cx, cy, r, paint, thickness, dash) = place(top + left, dx: cx - r, dy: cy - r, circle(
  radius: r,
  fill: none,
  stroke: (paint: paint, thickness: thickness, cap: "round", dash: dash),
))

#let trails(cx, cy, radii, paint: white, thickness: 0.5pt) = {
  for (i, r) in radii.enumerate() {
    arc(cx, cy, r, paint, thickness, (
      array: (r * 0.42 + calc.rem(i * 37, 50) * 1pt, r * 0.16 + calc.rem(i * 53, 40) * 1pt),
      phase: i * 61pt,
    ))
  }
}

#let starfield(stars, links: (), color: white, line-alpha: 45%) = {
  for (a, b) in links {
    let p = stars.at(a)
    let q = stars.at(b)
    place(top + left, line(
      start: (p.at(0), p.at(1)),
      end: (q.at(0), q.at(1)),
      stroke: 0.5pt + color.transparentize(line-alpha),
    ))
  }
  for (x, y, s, g) in stars {
    place(top + left, dx: x - s / 2, dy: y - s / 2, block(sparkle(
      size: s,
      fill: if g { gold } else { color },
    )))
  }
}

#let cover-rings = (
  (0pt, 0pt, 34pt),
  (6pt, -4pt, 62pt),
  (-5pt, 6pt, 92pt),
  (8pt, 5pt, 126pt),
  (-9pt, -6pt, 160pt),
  (4pt, 10pt, 232pt),
  (-12pt, 4pt, 276pt),
  (10pt, -12pt, 334pt),
  (-6pt, 14pt, 398pt),
)

#let cover-art = block(width: 100%, height: 100%, clip: true, {
  let cx = 76%
  let cy = 65%
  arc(cx, cy, 300pt, star-blue.lighten(90%), 46pt, none)
  arc(cx, cy, 214pt, star-blue.lighten(62%), 26pt, none)
  arc(cx, cy, 178pt, star-blue.lighten(38%), 9pt, none)
  arc(cx, cy, 196pt, star-blue, 1.2pt, none)
  let turns = rand-seq(60, seed: 41)
  for (i, (ox, oy, r)) in cover-rings.enumerate() {
    arc(cx + ox, cy + oy, r, gold, 0.6pt, none)
    for k in range(if i < 3 { 2 } else { 3 }) {
      let t = turns.at(i * 3 + k) * 360deg
      let rise = oy + r * calc.sin(t)
      if rise > -236pt and rise < 258pt {
        place(top + left, dx: cx + ox + r * calc.cos(t) - 2.2pt, dy: cy + rise - 2.2pt, circle(radius: 2.2pt, fill: star-blue))
      }
    }
  }
  place(top + left, dx: cx - 11pt, dy: cy - 11pt, block(sparkle(size: 22pt, fill: gold)))
})

#let part-constellation = (
  (16%, 9%, 6pt, false),
  (27%, 14%, 9pt, false),
  (37%, 8%, 5pt, false),
  (64%, 7.5%, 5pt, false),
  (75%, 14.5%, 10pt, true),
  (86%, 9.5%, 6pt, false),
)

#let part-sky(seed: 5) = block(width: 100%, height: 100%, clip: true, {
  place(rect(width: 100%, height: 66%, fill: gradient.linear(
    dir: ttb,
    (night, 0%),
    (star-blue.darken(20%), 26%),
    (star-blue, 48%),
    (star-blue.lighten(32%), 66%),
    (star-blue.lighten(68%), 82%),
    (star-blue.lighten(90%), 92%),
    (white, 100%),
  )))
  trails(50%, 70%, range(1, 13).map(i => 120pt + i * 44pt), paint: white.transparentize(76%))
  scatter(520, seed: seed,
    keep: (x, y) => if y < 0.4 { 0.95 } else if y < 0.72 { calc.pow((0.72 - y) / 0.32, 1.4) } else { 0.0 },
    paint: (x, y) => if y < 0.5 { white.transparentize(8% + y * 40%) } else {
      star-blue.lighten(35%).transparentize(calc.min(88%, 30% + (y - 0.5) * 260%))
    })
  starfield(part-constellation, links: ((0, 1), (1, 2), (3, 4), (4, 5)), line-alpha: 55%)
})
