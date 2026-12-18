import { useId } from 'react';

// Scalable editorial covers for articles without photography.
export default function InsightCover({ article }) {
  const id = useId();
  const topic = article.category.toLowerCase();
  const kind = article.slug.includes('minimalist') ? 'arches'
    : topic.includes('seo') ? 'search' : topic.includes('brand') ? 'type'
    : topic.includes('marketing') ? 'target' : 'web';
  const dark = kind === 'type' || kind === 'target';
  const ink = dark ? '#f5f2eb' : '#171715';
  const paper = dark ? '#191918' : '#eae7df';
  const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i));
  return (
    <svg aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full transition-transform duration-700 motion-safe:group-hover:scale-105">
      <defs>
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill={ink} opacity=".27" />
        </pattern>
        <linearGradient id={id+'shade'} x2="1" y2="1">
          <stop stopColor="#fff" /><stop offset="1" stopColor="#a7a49c" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={paper} />
      <rect width="640" height="360" fill={`url(#${id})`} />
      {kind === 'web' && (
        <g transform="translate(320 180) matrix(.9 -.34 .74 .56 0 0)">
          <path d="M-600 -104H600M-600 104H600M-165 -600V600M165 -600V600" stroke="#99958c" fill="none" strokeDasharray="5 5" />
          {[84,42,0].map((offset,i) => (
            <g key={offset} transform={`translate(${36-offset*.82} ${offset-44})`}>
              <rect x="-165" y="-99" width="330" height="208" rx="7" fill="#111" />
              <rect x="-165" y="-104" width="330" height="208" rx="7" fill={i===1?'#222':'#faf9f5'} stroke="#111" strokeWidth="2" />
              <path d="M-165 -81H165" stroke="#191919" />
              {repeat(3,j=><circle key={j} cx={-151+j*10} cy="-92" r="2.6" />)}
            </g>
          ))}
          <g transform="translate(36 -44)">
            <path d="M-147 -60h28M65 -60h24m6 0h24m6 0h24" stroke="#111" strokeWidth="4" />
            <text x="-148" y="0" fontFamily="Georgia,serif" fontSize="45" letterSpacing="-2">Studio.</text>
            <path d="M-146 16h112m-112 8h94" stroke="#666" strokeWidth="2" />
            <rect x="-146" y="42" width="62" height="17" />
            <rect x="10" y="-40" width="137" height="119" fill={`url(#${id}shade)`} />
            {repeat(10,j=><path key={j} d={`M${22+j*6} 79v-51l${49-j*2} -50v101`} fill="#1d1d1b" stroke="#eee" />)}
          </g>
        </g>
      )}
      {kind === 'arches' && repeat(13,i=>(
        <path key={i} transform={`translate(${i*19} ${i*9})`} d="M18 370V212a188 188 0 0 1 376 0v158" fill={`url(#${id}shade)`} stroke="#232321" strokeWidth="2" />
      ))}
      {kind === 'search' && <g transform="rotate(-12 320 180)">
        {repeat(16,i=><path key={i} d={`M80 ${70+i*16}h${i%3===0?365:470}`} stroke="#86837c" strokeWidth="3" />)}
        <path d="M360 222l147 133" stroke={ink} strokeWidth="33" />
        <circle cx="290" cy="160" r="115" fill={paper} stroke={ink} strokeWidth="15" />
        {repeat(7,i=><rect key={i} x={210+i*24} y={206-i*15} width="16" height={18+i*15} fill={ink} />)}
      </g>}
      {kind === 'type' && <g fill={ink}>
        <text x="320" y="274" fontFamily="Georgia,serif" fontSize="300" textAnchor="middle" letterSpacing="-18">Aa</text>
        <path d="M0 76H640M0 141H640M0 274H640M158 0V360M504 0V360" stroke={ink} opacity=".5" />
      </g>}
      {kind === 'target' && <g stroke={ink} fill="none">
        {repeat(14,i=><circle key={i} cx="320" cy="180" r={12+i*17} strokeWidth={1+i*.37} />)}
        <path d="M320 180L495 35m-95 5l95-5-22 92" stroke={paper} strokeWidth="32" />
        <path d="M320 180L495 35m-95 5l95-5-22 92" strokeWidth="14" />
      </g>}
    </svg>
  );
}
