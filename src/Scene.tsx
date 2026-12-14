// Seeded silhouettes keep the same ink landscape across renders.
let seed = 261;
const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
function mountain(points: number[][], color: string, rough: number) {
  const line = points.slice(1).flatMap(([x, y], i) => {
    const [a, b] = points[i],
      n = Math.ceil((x - a) / 2);
    return seq(n).map((j) => [
      a + ((x - a) * j) / n,
      b +
        ((y - b) * j) / n +
        rough * (r() + 0.58 * Math.sin(j / 3) + 0.4 * Math.cos(j / 5)),
    ]);
  });
  return <polygon points={line.join(" ") + " 910,310 0,310"} fill={color} />;
}
function crown(x: number, y: number, w: number, c: string) {
  return (
    <g>
      {seq(60).map((i) => {
        let a = r() * 6.28,
          d = Math.sqrt(r()) * w;
        return (
          <ellipse
            key={i}
            cx={x + Math.cos(a) * d}
            cy={y + Math.sin(a) * d * 0.43}
            rx={w * (0.06 + r() * 0.21)}
            ry={w * (0.04 + r() * 0.12)}
            fill={c}
            opacity={0.55 + r() * 0.45}
          />
        );
      })}
    </g>
  );
}
function pine(x: number, y: number, size: number, color = "#204d46") {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={color}>
      <path d="M-5 0Q-1-20-10-37Q-15-47-5-57L-7-80L-2-58L10-69L0-54Q-12-47-5-35L10-20L5 0Z" />
      <path
        fill="none"
        stroke={color}
        strokeWidth="2"
        d="M-6-36L-29-44L-34-53M-4-35L23-44L31-59M-27-43L-49-40M-8-43L-28-63M-5-54L14-68M2-17L22-20L39-34"
      />
      {crown(-34, -53, 18, color)}
      {crown(-45, -42, 17, color)}
      {crown(32, -58, 23, color)}
      {crown(-6, -80, 24, color)}
      {crown(16, -73, 12, color)}
      {crown(39, -34, 18, color)}
      {crown(-23, -66, 15, color)}
    </g>
  );
}
function pavilion() {
  return (
    <g transform="translate(561 113) scale(.93)">
      <path fill="#445f54" d="M-5 111H159L182 126H-25Z" />
      <path fill="#e1c89d" d="M4 50H151V105H4Z" />
      {seq(6).map((i) => (
        <path key={i} fill="#46625a" d={`M${9 + i * 24} 58h21v42h-21z`} />
      ))}
      {seq(32).map((i) => (
        <path key={i} stroke="#bca87c" d={`M${10 + i * 4.4} 60v34`} />
      ))}
      {seq(5).map((i) => (
        <path key={i} stroke="#c9b991" d={`M6 ${62 + i * 7}h144`} />
      ))}
      {seq(5).map((i) => (
        <path key={i} fill="#824839" d={`M${i * 35 + 1} 52h7v56h-7z`} />
      ))}
      <path stroke="#854638" strokeWidth="6" d="M-2 57H153M0 104H151" />
      <path stroke="#b36949" strokeWidth="2" d="M-4 93H156M0 99H153" />
      <path fill="#386155" d="M-23 42Q70 58 176 42L151 58H0Z" />
      <path
        fill="#303f3c"
        d="M-34 34Q-3 32 34 8L32 3Q75 11 119 3L117 8Q147 32 185 34Q142 55 74 53Q4 54-34 34"
      />
      <path
        fill="#576965"
        d="M-25 34Q13 30 34 10Q75 17 118 10Q152 34 178 34Q76 59-25 34"
      />
      {seq(39).map((i) => {
        const t = i / 38;
        return (
          <path
            key={i}
            fill="none"
            stroke="#273d3c"
            opacity=".8"
            strokeWidth="1.7"
            d={`M${34 + t * 84} ${10 + 5 * Math.sin(t * 3.14)}q${(t - 0.5) * 27} 18 ${(t - 0.5) * 113} ${25 + 7 * Math.sin(t * 3.14)}`}
          />
        );
      })}
      <path
        d="M-34 32Q70 62 185 32M31 3Q69 11 120 3"
        fill="none"
        stroke="#203736"
        strokeWidth="3"
      />
      <path
        d="M-28 39Q75 68 180 39M-12 48Q76 65 164 48"
        fill="none"
        stroke="#d9b685"
        strokeWidth="1.4"
      />
      {seq(23).map((i) => (
        <path
          key={i}
          stroke="#af6044"
          strokeWidth="3"
          d={`M${i * 7} ${48 + 6 * Math.sin((i / 22) * Math.PI)}v5`}
        />
      ))}
    </g>
  );
}
const art = (
  <svg
    className="scene"
    viewBox="0 0 900 310"
    preserveAspectRatio="xMaxYMid slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="stone" x2="0" y2="1">
        <stop stopColor="#638f84" />
        <stop offset="1" stopColor="#d2dfcc" />
      </linearGradient>
      <linearGradient id="mist" x2="0" y2="1">
        <stop stopColor="#ebe7d1" stopOpacity="0" />
        <stop offset="1" stopColor="#f8efda" />
      </linearGradient>
      <linearGradient id="water" x2="0" y2="1">
        <stop stopColor="#d2ded0" />
        <stop offset="1" stopColor="#88b3ab" />
      </linearGradient>
      <filter id="grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".65"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
    </defs>
    <circle cx="488" cy="86" r="52" fill="#e87655" />
    <path
      d="M235 109Q296 88 377 97T589 97Q503 109 428 106ZM470 68 Q560 51 650 70Z"
      fill="#fff5df"
      opacity=".55"
    />
    {mountain(
      [
        [0, 140],
        [195, 138],
        [264, 98],
        [300, 116],
        [340, 76],
        [387, 123],
        [462, 140],
        [510, 112],
        [538, 118],
        [621, 59],
        [655, 69],
        [699, 24],
        [755, 79],
        [864, 46],
        [910, 97],
      ],
      "#b9cec0",
      3,
    )}
    {mountain(
      [
        [0, 180],
        [179, 164],
        [279, 141],
        [314, 105],
        [350, 155],
        [389, 119],
        [426, 154],
        [480, 136],
        [543, 157],
        [636, 82],
        [665, 107],
        [703, 62],
        [744, 115],
        [843, 56],
        [910, 81],
      ],
      "url(#stone)",
      4,
    )}
    <rect y="110" width="900" height="90" fill="url(#mist)" />
    {mountain(
      [
        [0, 242],
        [186, 223],
        [285, 162],
        [319, 169],
        [372, 140],
        [447, 179],
        [480, 181],
        [561, 155],
        [599, 158],
        [740, 98],
        [788, 130],
        [890, 66],
        [910, 94],
      ],
      "#759f90",
      3,
    )}
    <rect y="161" width="900" height="52" fill="url(#mist)" />
    {mountain(
      [
        [0, 224],
        [210, 209],
        [282, 192],
        [328, 184],
        [410, 209],
        [500, 211],
        [550, 174],
        [615, 191],
        [750, 125],
        [808, 96],
        [910, 135],
      ],
      "#517e71",
      3,
    )}
    <path fill="url(#water)" d="M0 214H900V310H0Z" />
    {seq(140).map((i) => (
      <rect
        key={i}
        x={r() * 800}
        y={214 + r() * 96}
        width={r() * 110}
        height={r() * 1.8}
        fill={i % 3 ? "#fff5db" : "#549186"}
        opacity={r() * 0.8}
      />
    ))}
    {seq(18).map((i) => (
      <path
        key={i}
        d={`M${458 + r() * 40} ${214 + i * 4}h${r() * 35}`}
        stroke="#fff1d2"
        strokeWidth="2"
      />
    ))}
    {seq(5).map((i) => (
      <path
        key={i}
        transform={`translate(${[348, 375, 398, 405, 351][i]} ${[62, 73, 53, 82, 88][i]}) scale(${0.55 + r() * 0.52}) rotate(${r() * 28 - 14})`}
        fill="#284c45"
        d="M-13-5Q-4-4 0 1Q4-5 14-4Q5-3 0 5Q-5-2-13-5"
      />
    ))}
    <path d="M476 232L522 207L724 194L800 244Z" fill="#46685b" />
    {pine(545, 215, 0.88, "#315f53")}
    {pine(710, 214, 1.35, "#284f47")}
    {pavilion()}
    {seq(27).map((i) => (
      <ellipse
        key={i}
        cx={500 + i * 11}
        cy={225 + r() * 12}
        rx={8 + r() * 18}
        ry={5 + r() * 9}
        fill={["#2c554d", "#587565", "#304b43"][i % 3]}
      />
    ))}
    {crown(555, 218, 28, "#a46b43")}
    {crown(709, 213, 43, "#314e41")}
    <path
      fill="#1e4542"
      d="M475 310Q535 277 603 278T733 237L789 181L900 119V310"
    />
    {pine(750, 255, 1.12)}
    {pine(871, 249, 2.1, "#153f3d")}
    {crown(630, 288, 40, "#427265")}
    {crown(701, 292, 64, "#2d5a50")}
    {crown(801, 267, 95, "#153b39")}
    <path
      fill="#483f32"
      d="M900 4Q814 45 773 29Q744 19 673 50Q744 12 779 21Q820 23 870 0ZM832 24Q787 83 718 79Q792 73 814 25M783 25L743 5L782 19Z"
    />
    {seq(98).map((i) => {
      const x = 682 + r() * 224,
        y = 20 + (900 - x) * 0.12 + r() * 42 - 35 + (i % 3 ? 0 : 38);
      return (
        <g
          key={i}
          transform={`translate(${x} ${y}) scale(${0.35 + r() * 0.85})`}
          fill={["#de7859", "#c45c45", "#f5b595", "#ee9476"][i % 4]}
        >
          {seq(5).map((j) => (
            <ellipse
              key={j}
              cy="-4"
              rx="3.6"
              ry="4.8"
              transform={`rotate(${j * 72})`}
            />
          ))}
          <circle r="1.8" fill="#fff0bd" />
        </g>
      );
    })}
    <rect
      width="100%"
      height="100%"
      filter="url(#grain)"
      opacity=".22"
      style={{ mixBlendMode: "multiply" }}
    />
  </svg>
);
export default function Scene() {
  return art;
}
