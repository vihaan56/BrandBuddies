import { useId } from 'react';

const covers = new Map([
  ['marketplace-vs-own-website', 'notebooks'],
  ['website-reopening-checklist', 'open-sign'],
  ['logo-refresh-vs-rebrand', 'gift-box'],
  ['out-of-stock-product-pages-seo', 'sold-out'],
  ['how-to-turn-customer-feedback-into-a-case-study', 'case-study'],
  ['online-booking-vs-phone-booking-for-salons', 'salon-calendar'],
  ['google-search-console-query-analysis', 'queries'],
  ['how-to-choose-a-memorable-brand-name', 'name-tag'],
  ['website-design-brief-template', 'brief'],
  ['how-to-track-leads-from-blog-posts', 'enquiry-log'],
  ['separate-service-pages-for-each-city', 'route-map'],
  ['how-to-choose-portfolio-photos-for-your-homepage', 'contact-sheet'],
  ['whatsapp-enquiry-message-templates', 'chat'],
  ['how-to-write-a-local-service-page', 'local'],
  ['one-page-vs-multi-page-website', 'sitemap'],
  ['compare-website-development-quotes-india', 'web'],
  ['why-minimalist-web-architecture-converts', 'arches'],
  ['technical-seo-foundations-before-scaling-ads', 'search'],
  ['cohesive-visual-identity-for-growing-brands', 'type'],
  ['aligning-campaigns-with-landing-page-strategy', 'target'],
]);

function SoldOutCover() {
  return (
    <g transform="rotate(-9 320 180)">
      {[3, 2, 1, 0].map(i => (
        <g key={i} transform={`translate(320 ${145 + 23 * i})`} stroke="#171715" strokeWidth="3">
          <path d="M-172 0Q-159 83 0 83T172 0Z" fill="#faf9f5" />
          <ellipse rx="172" ry="67" fill="#faf9f5" />
          <ellipse rx="139" ry="49" fill="#202b40" />
        </g>
      ))}
      <g transform="rotate(20 320 170)">
        <rect x="188" y="132" width="264" height="76" fill="#faf9f5" stroke="#171715" strokeWidth="4" />
        <text x="320" y="184" textAnchor="middle" fontFamily="Georgia,serif" fontSize="42" fill="#171715">SOLD OUT</text>
      </g>
    </g>
  );
}

function CaseStudyCover() {
  return (
    <g transform="rotate(-8 320 180)" fill="#171715">
      <rect x="153" y="83" width="358" height="213" transform="rotate(14 332 190)" />
      <rect x="141" y="70" width="358" height="213" fill="#faf9f5" stroke="#171715" strokeWidth="3" />
      {[0, 80].map(offset => (
        <path key={offset} transform={`translate(${offset} 0)`}
          d="M242 113Q184 139 184 199A33 33 0 1 0 210 167Q217 142 249 127Z" />
      ))}
      <path d="M360 126H464M360 146H448M360 166H464M360 186H427" stroke="#171715" strokeWidth="5" />
      <path d="M355 223q25-43 15 2t32-9q-8 27 15 6t18 3l32-8" fill="none" stroke="#aa442b" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function SalonCalendarCover() {
  return (
    <g transform="rotate(-7 320 180)" fill="#171715" stroke="#171715">
      <rect x="143" y="67" width="270" height="230" rx="14" />
      <rect x="134" y="57" width="270" height="230" rx="14" fill="#faf9f5" strokeWidth="3" />
      <path d="M134 111H404" strokeWidth="3" />
      {[184,269,354].map(x => <path key={x} d={`M${x} 44v33`} strokeWidth="11" strokeLinecap="round" />)}
      <text x="269" y="245" fontFamily="Georgia,serif" fontSize="143" textAnchor="middle">15</text>
      <g transform="translate(449 191) rotate(23)">
        <path d="M-36 75L48-129Q58-108 28-40L-23 80ZM36 75L-48-129Q-58-108-28-40L23 80Z" stroke="#faf9f5" strokeWidth="2" />
        <circle r="6" fill="#faf9f5" />
        {[-40,40].map(x => <circle key={x} cx={x} cy="96" r="25" fill="none" strokeWidth="11" />)}
      </g>
    </g>
  );
}

function QueryCover() {
  return (
    <g transform="rotate(-7 320 180)" stroke="#171715" strokeWidth="3">
      <path d="M256 94C350 94 310 180 414 180H256M256 266C350 266 310 180 414 180" fill="none" />
      {['how', 'when', 'why'].map((word, i) => (
        <g key={word} transform={`translate(100 ${64 + i * 86})`}>
          <rect width="181" height="60" rx="30" fill="#faf9f5" />
          <circle cx="30" cy="28" r="10" fill="none" />
          <path d="M37 35l9 9" />
          <text x="60" y="40" fontSize="34" fontFamily="Georgia,serif" stroke="none">{word}…</text>
        </g>
      ))}
      <circle cx="448" cy="180" r="93" fill="#171715" />
      <text x="448" y="232" textAnchor="middle" fontSize="160" fontFamily="Georgia,serif" fill="#faf9f5" stroke="none">?</text>
    </g>
  );
}

function NameTagCover() {
  const tag = 'M126 94H425L512 166V204L425 276H126Z';
  return (
    <g transform="rotate(-13 320 180)" fill="#171715" strokeLinejoin="round">
      <path d={tag} transform="translate(6 11)" />
      <path d={tag} fill="#faf9f5" stroke="#171715" strokeWidth="3" />
      <path d="M399 95V275" stroke="#99958c" strokeDasharray="6 5" strokeWidth="2" />
      <text x="150" y="207" fontFamily="Georgia,serif" fontSize="79" letterSpacing="-5">Name?</text>
      <path d="M152 229Q256 220 371 229" fill="none" stroke="#aa442b" strokeWidth="5" />
      <circle cx="456" cy="185" r="19" />
      <circle cx="456" cy="185" r="11" fill="#eae7df" />
      <path d="M456 185C575 64 640 183 540 205S440 192 456 185" fill="none" stroke="#171715" strokeWidth="4" />
    </g>
  );
}

function BriefCover() {
  return (
    <g stroke="#171715" strokeWidth="3" strokeLinejoin="round">
      <g transform="rotate(-7 300 180)">
        <path d="M148 72H452V316H148Z" fill="#171715" />
        <path d="M138 62H442V306H138Z" fill="#faf9f5" />
        <text x="162" y="127" fontFamily="Georgia,serif" fontSize="56" stroke="none" letterSpacing="-3">Brief.</text>
        <path d="M162 148H418M162 180H253M162 195H225M162 210H241M162 256H218" />
        <path d="M275 175H418V268H275ZM275 175L418 268M275 268L418 175" strokeWidth="2" fill="none" />
        <path d="M162 246H223V265H162Z" fill="#171715" />
      </g>
      <g transform="translate(346 265) rotate(36)">
        <path d="M0 0L-17-45V-255H17V-45Z" fill="#faf9f5" />
        <path d="M-17-45V-232H17V-45Z M0 0L-6-16H6Z" fill="#171715" />
        <path d="M-6-225V-50" stroke="#faf9f5" strokeWidth="2" />
      </g>
    </g>
  );
}

function EnquiryLogCover() {
  return (
    <g transform="rotate(-8 320 180)" fill="#171715">
      <rect x="164" y="66" width="340" height="248" rx="9" />
      <rect x="156" y="57" width="340" height="248" rx="9" fill="#faf9f5" stroke="#171715" strokeWidth="3" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x="142" y={78 + i * 32} width="32" height="8" rx="4" />
      ))}
      <text x="197" y="116" fontFamily="Georgia,serif" fontSize="43" letterSpacing="-2">Enquiries</text>
      <path d="M196 134H470M196 170H470M196 206H470M196 242H470M196 278H470M245 134V278M390 134V278" stroke="#aaa69d" />
      {[92, 62, 117, 79].map((w,i) => (
        <g key={w} transform={`translate(210 ${152 + i * 36})`}>
          <circle r="6" />
          <path d={`M50 0h${w}`} stroke="#171715" strokeWidth="5" />
        </g>
      ))}
      <g transform="rotate(15 445 200)">
        <circle cx="445" cy="200" r="65" />
        <path d="M411 202l22 22 47-52" fill="none" stroke="#faf9f5" strokeWidth="10" />
      </g>
    </g>
  );
}

function RouteMapCover() {
  const outline = 'M110 96L250 48L390 96L530 48V258L390 306L250 258L110 306Z';
  return (
    <g strokeLinejoin="round">
      <path d={outline} fill="#171715" transform="translate(9 10)" />
      {[110, 250, 390].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? 48 : 96}) skewY(${i === 1 ? 18.925 : -18.925})`}>
          <rect width="140" height="210" fill={i === 1 ? '#b7b4ac' : '#faf9f5'} />
          <path d="M0 42H140M0 98H140M0 160H140M34 0V210M102 0V210M0 201L140 11" stroke={i === 1 ? '#d6d3ca' : '#dedcd5'} strokeWidth="8" fill="none" />
        </g>
      ))}
      <path d={outline} stroke="#171715" strokeWidth="3" fill="none" />
      <path d="M170 222C160 112 230 94 310 181S451 222 469 125" stroke="#171715" strokeDasharray="9 6" strokeWidth="5" fill="none" />
      {[[170,222],[310,181],[469,125]].map(([x,y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="17" fill="#171715" />
          <circle cx={x} cy={y} r="7" fill="#faf9f5" />
        </g>
      ))}
    </g>
  );
}

function ContactSheetCover() {
  return (
    <g transform="rotate(-8 320 180)">
      <rect x="104" y="61" width="448" height="260" fill="#171715" />
      <rect x="95" y="52" width="448" height="260" fill="#faf9f5" stroke="#171715" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5].map(i => (
        <g key={i} transform={`translate(${110 + i % 3 * 142} ${67 + Math.floor(i / 3) * 118})`}>
          <rect width="132" height="94" fill={i === 1 ? '#191918' : '#cbc8bf'} />
          <g transform={i % 2 ? 'translate(132 0) scale(-1 1)' : undefined}>
            <circle cx={26 + i * 9} cy="29" r={12 + i * 2} fill="#faf9f5" />
            <path d={`M0 94V69L${73 + i * 7} 24L132 69V94Z`} fill="#8b8982" />
            <path d={`M0 94V83L${28 + i * 8} 46L132 89V94Z`} fill={i === 1 ? '#faf9f5' : '#171715'} />
          </g>
          <text x="1" y="106" fontFamily="monospace" fontSize="10">0{i + 1}</text>
        </g>
      ))}
      <path d="M376 54C306 20 222 58 237 124S398 192 407 113C413 66 363 39 297 52" fill="none" stroke="#aa442b" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function EnquiryCover() {
  return (
    <g transform="rotate(-8 320 180)" stroke="#171715" strokeWidth="3" strokeLinejoin="round">
      <path d="M105 99 Q105 69 135 69 H363 Q393 69 393 99 V169 Q393 199 363 199 H191 L140 236 V199 H135 Q105 199 105 169Z" fill="#171715" transform="translate(7 8)" />
      <path d="M105 99 Q105 69 135 69 H363 Q393 69 393 99 V169 Q393 199 363 199 H191 L140 236 V199 H135 Q105 199 105 169Z" fill="#faf9f5" />
      <text x="140" y="154" fontFamily="Georgia,serif" fontSize="64" letterSpacing="-3" stroke="none">Price?</text>
      <path d="M290 159 H501 Q533 159 533 191 V258 Q533 290 501 290 H491 V329 L437 290 H290 Q258 290 258 258 V191 Q258 159 290 159Z" fill="#171715" stroke="#eae7df" />
      <g stroke="#faf9f5" fill="none" strokeLinecap="round">
        <path d="M294 197h192m-192 21h153m-153 21h98" strokeWidth="6" />
        <path d="M448 255l10 10 22-25m-14 18 7 7 22-25" strokeWidth="4" />
      </g>
    </g>
  );
}

function LocalServiceCover() {
  return (
    <g transform="rotate(-7 320 180)" fill="#171715">
      <rect x="132" y="83" width="390" height="232" rx="12" />
      <rect x="124" y="74" width="390" height="232" rx="12" fill="#faf9f5" stroke="#171715" strokeWidth="3" />
      <path d="M124 102H514" stroke="#171715" strokeWidth="2" />
      <path d="M142 88h1m11 0h1m11 0h1" stroke="#171715" strokeWidth="6" strokeLinecap="round" />
      <text x="147" y="183" fontFamily="Georgia,serif" fontSize="52" letterSpacing="-3">Local.</text>
      <path d="M150 201h119m-119 10h97m-97 10h110" stroke="#797770" strokeWidth="3" />
      <rect x="150" y="243" width="79" height="21" />
      <path d="M206 254h13m-5-5 5 5-5 5" stroke="#fff" fill="none" strokeWidth="1.5" />
      <svg x="289" y="117" width="209" height="173" overflow="hidden">
        <rect width="209" height="173" fill="#d0cdc4" />
        <path d="M-5 48 216 0M-5 136 216 88M-5 173 216 125M17 -5 58 180M147 -5 188 180M102 108l16 72M-8 88l64-14" stroke="#fff" strokeWidth="7" />
        <path d="M-5 152 102 108 224 157M102 108 78 -5" stroke="#fff" strokeWidth="15" fill="none" />
        <path d="M22 146 102 108 88 44" fill="none" stroke="#171715" strokeDasharray="5 4" strokeWidth="3" />
        <circle cx="22" cy="146" r="6" />
      </svg>
      <ellipse cx="391" cy="225" rx="30" ry="7" opacity=".25" />
      <path d="M391 223C367 195 321 145 321 107a70 70 0 1 1 140 0c0 38-46 88-70 116Z" stroke="#faf9f5" strokeWidth="4" />
      <circle cx="391" cy="107" r="27" fill="#faf9f5" />
    </g>
  );
}

function SiteMapCover() {
  return (
    <g fill="#faf9f5">
      <path d="M434 140V242M340 242V194H528V242" stroke="#faf9f5" strokeWidth="2" fill="none" />
      <path d="M272 50V310" stroke="#aaa69d" strokeDasharray="4 6" />
      <text x="272" y="191" textAnchor="middle" fontFamily="Georgia,serif" fontSize="32" fontStyle="italic" stroke="#191918" strokeWidth="12" paintOrder="stroke">vs</text>
      {[[95,78,140,216],[364,66,140,93],[301,230,78,64],[395,230,78,64],[489,230,78,64]].map(([x,y,w,h],i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x="5" y="5" width={w} height={h} rx="5" fill="#191918" stroke="#aaa69d" />
          <rect width={w} height={h} rx="5" />
          <path d={`M0 14H${w}`} stroke="#191918" />
          <path d="M8 7h1m5 0h1m5 0h1" stroke="#191918" strokeWidth="3" strokeLinecap="round" />
          <g fill="#191918">
            {i < 2 ? <>
              <rect x="10" y="24" width="120" height="56" />
              <circle cx="95" cy="52" r="21" fill="#faf9f5" />
              <path d="M20 43h42m-42 7h32m-32 12h18" stroke="#faf9f5" strokeWidth="3" />
            </> : <>
              <rect x="8" y="23" width="24" height="31" fill={i===3?'#aaa69d':'#191918'} />
              <path d="M39 29h30m-30 7h25m-25 7h19" stroke="#191918" strokeWidth="2" />
            </>}
            {i===0 && <>
              <path d="M10 94h120m-120 8h92m-92 8h110" stroke="#191918" strokeWidth="3" />
              <path d="M10 123h57v47H10zM73 123h57v47H73z" fill="#aaa69d" />
              <rect x="42" y="184" width="56" height="17" />
            </>}
          </g>
        </g>
      ))}
    </g>
  );
}

// Give new posts a stable geometric print until custom artwork is assigned.
function GeometricCover({ slug, ink }) {
  const seed = Array.from(slug).reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 0);
  return Array.from({ length: 16 }, (_, i) => (
    <path key={i} fill={ink} transform={`translate(${200 + i%4*80} ${60 + Math.floor(i/4)*80}) rotate(${90*((seed >>> (2*i)) & 3)})`}
      d="M-39 -39H39A78 78 0 0 1 -39 39Z" />
  ));
}

// Scalable editorial covers for articles without photography.
export default function InsightCover({ article }) {
  const id = useId();
  const kind = covers.get(article.slug);
  const dark = kind === 'type' || kind === 'target' || kind === 'sitemap';
  const ink = dark ? '#f5f2eb' : '#171715';
  const paper = dark ? '#191918' : '#eae7df';
  const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i));
  return (
    <svg aria-hidden="true" viewBox="0 0 640 360" preserveAspectRatio={kind === "sitemap" ? "xMidYMid meet" : "xMidYMid slice"} style={{ backgroundColor: paper }}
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
      {kind === 'notebooks' && ['#243b50', '#dda84f'].map((colour, i) => (
        <g key={colour} transform={i ? 'translate(333 42) rotate(12 88 130)' : 'translate(143 58) rotate(-11 88 130)'} stroke="#171715" strokeWidth="3">
          <rect x="8" y="9" width="176" height="246" rx="10" fill="#171715" />
          <rect x="4" y="4" width="176" height="246" rx="10" fill="#fffaf1" />
          <rect width="176" height="246" rx="10" fill={colour} />
          <path d="M15 6v234" stroke="#fffaf1" strokeWidth="1.5" strokeDasharray="5 4" />
          <rect x="34" y="55" width="110" height="81" rx="3" fill="#fffaf1" />
          <text x="89" y="105" textAnchor="middle" fontFamily="Georgia,serif" fontSize="31" stroke="none" fill="#171715">{i ? '₹190' : '₹150'}</text>
          <path d="M47 119h84" strokeWidth="1" />
          <path d="M157 0v247" strokeWidth="8" />
        </g>
      ))}
      {kind === 'open-sign' && (
        <g stroke="#171715" strokeWidth="4">
          <path d="M186 172 320 53 444 131" fill="none" />
          <circle cx="320" cy="53" r="10" fill="#faf8f2" />
          <g transform="rotate(-9 320 210)">
            <rect x="150" y="142" width="360" height="156" rx="18" fill="#171715" />
            <rect x="140" y="132" width="360" height="156" rx="18" fill="#af422c" />
            <rect x="151" y="143" width="338" height="134" rx="10" stroke="#faf8f2" strokeWidth="2" fill="none" />
            <circle cx="190" cy="151" r="6" fill="#faf8f2" />
            <circle cx="450" cy="151" r="6" fill="#faf8f2" />
            <text x="320" y="244" textAnchor="middle" fontFamily="Georgia,serif" fontSize="95" fill="#faf8f2" stroke="none">OPEN</text>
          </g>
        </g>
      )}
      {kind === 'gift-box' && (
        <g transform="rotate(-9 320 180)" stroke="#171715" strokeWidth="3" strokeLinejoin="round">
          <rect x="162" y="94" width="346" height="210" fill="#171715" />
          <rect x="145" y="75" width="346" height="210" fill="#285647" />
          <rect x="157" y="87" width="322" height="186" fill="none" stroke="#dabe83" strokeWidth="2" />
          <path fill="#f7efdc" d="M145 164h346v32H145z" />
          <circle cx="318" cy="180" r="80" fill="#dabe83" />
          <circle cx="318" cy="180" r="72" fill="#f7efdc" />
          {[293, 343, 318].map((x,i) => <circle key={x} cx={x} cy={i === 2 ? 153 : 171} r="19" fill="#dabe83" />)}
          <path d="M264 176h108q-9 43-54 43t-54-43Z" fill="#285647" />
          <path d="M294 225h48M318 116v10m-28-3 6 10m50-10-6 10" fill="none" />
        </g>
      )}
      {kind === 'sold-out' && <SoldOutCover />}
      {kind === 'case-study' && <CaseStudyCover />}
      {kind === 'salon-calendar' && <SalonCalendarCover />}
      {kind === 'queries' && <QueryCover />}
      {kind === 'name-tag' && <NameTagCover />}
      {kind === 'brief' && <BriefCover />}
      {kind === 'enquiry-log' && <EnquiryLogCover />}
      {kind === 'route-map' && <RouteMapCover />}
      {kind === 'contact-sheet' && <ContactSheetCover />}
      {kind === 'chat' && <EnquiryCover />}
      {kind === 'local' && <LocalServiceCover />}
      {kind === 'sitemap' && <SiteMapCover />}
      {!kind && <GeometricCover slug={article.slug} ink={ink} />}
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
