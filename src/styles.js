// Styles shared by the sidebar, the dashboard tabs and the pop-up menu.
// Every entry is a .ss-row holding a paint layer (.ss-fx) under the real, clickable element.
export const LOOK_CSS = `
.ss-row{position:relative;--c1:var(--ss-c1,var(--ss-s1,var(--primary-color)));--c2:var(--ss-c2,var(--ss-s2,var(--c1)));
  --ink:var(--ss-ink,var(--ss-sink,var(--text-primary-color,#fff)));--f1:var(--ss-f1,var(--ss-sf1,var(--primary-color)));--f2:var(--ss-f2,var(--ss-sf2,var(--f1)));
  --r:8px;--ss-t:.22s;perspective:500px}
.ss-row .ss-fx{position:absolute;inset:0;border-radius:var(--r);overflow:hidden;pointer-events:none;transition:background-color var(--ss-t),box-shadow var(--ss-t),opacity var(--ss-t)}
.ss-row .ss-fx::before,.ss-row .ss-fx::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0}
[data-ss-shape=pill] .ss-row{--r:22px}
[data-ss-shape=square] .ss-row{--r:0px}
[data-ss-shape=tab] .ss-row{--r:16px 4px 4px 16px}

/* fills: group headers, and the page that is open */
[data-ss-fill=tint] .ss-row.hdr>.ss-fx{background:color-mix(in srgb,var(--c1) 15%,transparent)}
[data-ss-fill=glass] .ss-row.hdr>.ss-fx,[data-ss-fill=glass] .ss-row.act>.ss-fx{background:linear-gradient(135deg,color-mix(in srgb,var(--c1) 30%,transparent),color-mix(in srgb,var(--c2) 10%,transparent));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px color-mix(in srgb,var(--c1) 30%,transparent)}
[data-ss-fill=outline] .ss-row.hdr>.ss-fx{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c1) 65%,transparent)}
[data-ss-fill=outline] .ss-row.act>.ss-fx{background:color-mix(in srgb,var(--c1) 14%,transparent);box-shadow:inset 0 0 0 1.5px var(--c1)}
[data-ss-fill=solid] .ss-row.hdr>.ss-fx,[data-ss-fill=solid] .ss-row.act>.ss-fx{background:var(--f1)}
[data-ss-fill=gradient] .ss-row.hdr>.ss-fx,[data-ss-fill=gradient] .ss-row.act>.ss-fx{background:linear-gradient(100deg,var(--f1),var(--f2))}
[data-ss-fill=none] .ss-row.act>.ss-fx,[data-ss-fill=tint] .ss-row.act>.ss-fx{background:color-mix(in srgb,var(--c1) 22%,transparent)}
[data-ss-fill=solid] .ss-row:is(.hdr,.act){--fg:var(--ink)}
[data-ss-fill=gradient] .ss-row:is(.hdr,.act){--fg:var(--ink)}
.ss-row.ss-row.has>.ss-fx.ss-fx{box-shadow:inset 4px 0 0 var(--fg,var(--c1))}

/* the open page */
@keyframes ss-pulse{50%{box-shadow:0 0 3px 0 color-mix(in srgb,var(--c1) 40%,transparent);filter:brightness(.88)}}
@keyframes ss-shimmer{0%,35%{transform:translateX(-110%)}75%,100%{transform:translateX(110%)}}
@keyframes ss-flow{to{background-position:200% 0}}
@keyframes ss-comet{to{--ss-angle:360deg}}
[data-ss-active=bar] .ss-row.act>.ss-fx::after{opacity:1;inset:20% auto 20% 0;width:4px;border-radius:0 4px 4px 0;background:var(--fg,var(--c1))}
[data-ss-active=glow] .ss-row.act>.ss-fx,[data-ss-active=pulse] .ss-row.act>.ss-fx{box-shadow:0 0 14px 1px color-mix(in srgb,var(--c1) 65%,transparent),inset 0 0 10px color-mix(in srgb,var(--c2) 45%,transparent)}
[data-ss-active=pulse] .ss-row.act>.ss-fx{animation:ss-pulse 2.4s ease-in-out infinite}
[data-ss-active=shimmer] .ss-row.act>.ss-fx::after{opacity:1;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.5) 50%,transparent 65%);transform:translateX(-110%);animation:ss-shimmer 4s ease-in-out infinite}
[data-ss-active=flow] .ss-row.act>.ss-fx{background:linear-gradient(100deg,var(--f1),var(--f2),var(--f1));background-size:200% 100%;animation:ss-flow 5s linear infinite}
[data-ss-active=flow] .ss-row.act{--fg:var(--ink)}
[data-ss-active=comet] .ss-row.act>.ss-fx::before{opacity:1;padding:2px;background:conic-gradient(from var(--ss-angle,0deg),transparent 0 55%,var(--c2) 80%,var(--c1) 95%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:ss-comet 3s linear infinite}

/* an alert wins over everything else */
@keyframes ss-alert{0%,100%{box-shadow:inset 0 0 0 2px var(--ss-al),0 0 4px 0 var(--ss-al)}50%{box-shadow:inset 0 0 0 2px var(--ss-al),0 0 16px 3px var(--ss-al)}}
.ss-row.alert>.ss-fx{animation:ss-alert 1.6s ease-in-out infinite!important;box-shadow:inset 0 0 0 2px var(--ss-al)!important}
.ss-row.alert>.ss-fx::after{opacity:.22!important;inset:0!important;width:auto!important;border-radius:inherit!important;background:var(--ss-al)!important;transform:none!important;animation:none!important}

/* hover, only where there is a mouse */
@media (hover:hover){
[data-ss-hover=slide] .ss-row:hover>.ss-main{transform:translateX(5px)}
[data-ss-hover=lift] .ss-row:hover>.ss-main,[data-ss-hover=lift] .ss-row:hover>.ss-fx{transform:translateY(-2px)}
[data-ss-hover=lift] .ss-row:hover>.ss-fx{box-shadow:0 5px 12px -3px rgba(0,0,0,.4)}
[data-ss-hover=zoom] .ss-row:hover>.ss-main{transform:scale(1.05)}
[data-ss-hover=tilt] .ss-row:hover>.ss-main,[data-ss-hover=tilt] .ss-row:hover>.ss-fx{transform:rotateY(-12deg)}
[data-ss-hover=spotlight] .ss-row:hover>.ss-fx::after{opacity:1;inset:0;width:auto;transform:none;animation:none;background:radial-gradient(90px circle at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--c1) 55%,transparent),transparent)}
}
.ss-main{transition:transform var(--ss-t);transform-origin:left center}
.ss-row>.ss-fx{transition:background-color var(--ss-t),box-shadow var(--ss-t),transform var(--ss-t)}

/* color icons, with a thin light edge so they stand out on a colored row */
.ss-pic{width:26px;height:26px;margin:-1px;flex:none;display:block;object-fit:contain;-webkit-user-drag:none;filter:drop-shadow(0 0 .7px rgba(0,0,0,.5))}
.ss-row:is(.hdr,.act) .ss-pic{filter:drop-shadow(0 0 1px rgba(255,255,255,.75))}
.ss-pic.ss-pic.rest{filter:grayscale(1);opacity:.6}
/* a moving icon can wait until you point at its row, or until its page is open */
.ss-row.act .ss-pic[style],ha-tab-group-tab[active] .ss-pic[style]{content:var(--ss-go)}
@media (hover:hover){.ss-row:hover .ss-pic[style],ha-tab-group-tab:hover .ss-pic[style]{content:var(--ss-go)}}
/* icons move when you point at a row, and on the open page once */
@keyframes ss-i-bounce{30%{transform:translateY(-5px)}60%{transform:translateY(2px)}}
@keyframes ss-i-spin{to{transform:rotate(360deg)}}
@keyframes ss-i-wiggle{20%,60%{transform:rotate(-14deg)}40%,80%{transform:rotate(14deg)}}
@keyframes ss-i-beat{25%,70%{transform:scale(1.28)}45%{transform:scale(.95)}}
@keyframes ss-i-flip{to{transform:rotateY(360deg)}}
[data-ss-icon=bounce] .ss-row:is(:hover,.act) .ss-ic{animation:ss-i-bounce .55s ease}
[data-ss-icon=spin] .ss-row:is(:hover,.act) .ss-ic{animation:ss-i-spin .6s ease}
[data-ss-icon=wiggle] .ss-row:is(:hover,.act) .ss-ic{animation:ss-i-wiggle .55s ease}
[data-ss-icon=beat] .ss-row:is(:hover,.act) .ss-ic{animation:ss-i-beat .6s ease}
[data-ss-icon=flip] .ss-row:is(:hover,.act) .ss-ic{animation:ss-i-flip .6s ease}

/* live values */
.ss-badge{font-size:12px;line-height:18px;font-weight:600;padding:0 7px;border-radius:9px;white-space:nowrap;background:color-mix(in srgb,var(--c1) 26%,transparent);color:var(--fg,var(--ss-text))}
.ss-badge.dot{padding:0;width:9px;height:9px;background:var(--c1);box-shadow:0 0 6px var(--c1)}
[data-ss-fill=solid] .ss-row:is(.hdr,.act) .ss-badge,[data-ss-fill=gradient] .ss-row:is(.hdr,.act) .ss-badge{background:rgba(127,127,127,.35)}
.ss-row.alert .ss-badge{background:var(--ss-al);color:#fff}

/* weather painted into a header */
.ss-wx{position:absolute;inset:0;overflow:hidden;border-radius:inherit}
.ss-wx i{position:absolute;display:block}
.ss-wx.sun{background:linear-gradient(100deg,#2f8fe0,#63b8f2)}
.ss-wx.night{background:linear-gradient(100deg,#131a3f,#3b3f86)}
.ss-wx.cloud{background:linear-gradient(100deg,#4f7ea8,#7f9db8)}
.ss-wx.fog{background:linear-gradient(100deg,#6b7780,#8d989f)}
.ss-wx.rain{background:linear-gradient(100deg,#365a7c,#54718c)}
.ss-wx.pour{background:linear-gradient(100deg,#22405e,#3c566f)}
.ss-wx.snow{background:linear-gradient(100deg,#5d7fa3,#86a3bf)}
.ss-wx.storm{background:linear-gradient(100deg,#2a2748,#4d466f)}
.ss-row.wx{--fg:#fff!important}
[data-ss-fill] .ss-row.wx.wx .ss-badge,.ss-row.wx .ss-badge{background:rgba(0,0,0,.35);color:#fff}
.ss-row.wx .ss-main{text-shadow:0 1px 2px rgba(0,0,0,.55)}
@keyframes ss-drop{from{transform:translate(4px,-14px)}to{transform:translate(-6px,60px)}}
@keyframes ss-flake{from{transform:translate(0,-8px)}50%{transform:translate(6px,24px)}to{transform:translate(-2px,56px)}}
@keyframes ss-drift{from{transform:translateX(-70px)}to{transform:translateX(300px)}}
@keyframes ss-twinkle{50%{opacity:.2}}
@keyframes ss-flash{0%,91%,95%,100%{opacity:0}92%,97%{opacity:.75}}
@keyframes ss-rays{to{transform:rotate(360deg)}}
.ss-wx.sun i:first-child{left:auto!important;right:-14px;top:-20px!important;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,#fff3b0 0 18%,#ffd34d 30%,transparent 62%),repeating-conic-gradient(rgba(255,225,120,.55) 0 8deg,transparent 8deg 30deg);-webkit-mask:radial-gradient(circle,#000 40%,transparent 70%);mask:radial-gradient(circle,#000 40%,transparent 70%);animation:ss-rays 30s linear infinite}
.ss-wx.sun i:not(:first-child){display:none}
.ss-wx:is(.rain,.pour,.storm) i{top:0;width:1.5px;height:11px;background:rgba(210,232,255,.75);animation:ss-drop .8s linear infinite}
.ss-wx.pour i{height:16px;animation-duration:.5s}
.ss-wx.snow i{top:0;width:4px;height:4px;border-radius:50%;background:#fff;animation:ss-flake 3.4s linear infinite}
.ss-wx.night i{width:2px;height:2px;border-radius:50%;background:#fff;animation:ss-twinkle 3s ease-in-out infinite}
.ss-wx:is(.cloud,.fog) i{width:60px;height:18px;border-radius:12px;background:rgba(255,255,255,.28);filter:blur(3px);animation:ss-drift 26s linear infinite}
.ss-wx:is(.cloud,.fog) i:nth-child(n+4){display:none}
.ss-wx.storm::after{content:"";position:absolute;inset:0;background:#fff;opacity:0;animation:ss-flash 6s linear infinite}

/* calmer, or still */
[data-ss-motion=calm] .ss-row>.ss-fx,[data-ss-motion=calm] .ss-row>.ss-fx::before,[data-ss-motion=calm] .ss-row>.ss-fx::after{animation-duration:9s}
[data-ss-motion=calm] .ss-row .ss-ic{animation:none!important}
[data-ss-motion=off] .ss-row,[data-ss-motion=off] .ss-row *,[data-ss-motion=off] .ss-row *::before,[data-ss-motion=off] .ss-row *::after,[data-ss-motion=off]::before{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.ss-row,.ss-row *,.ss-row *::before,.ss-row *::after{animation:none!important;transition:none!important}}
`;

// The same rules with the data attributes on the shadow host.
export const hostLook = LOOK_CSS.replace(/(^|[,{}\n] *)(\[data-ss-[a-z]+(?:=[a-z]+)?\])/g, "$1:host($2)");

export const SIDEBAR_CSS = `${hostLook}
:host{--ss-text:var(--sidebar-text-color);position:relative;isolation:isolate}
:host([data-ss-back=wash]){background-image:linear-gradient(180deg,color-mix(in srgb,var(--ss-s1,var(--primary-color)) 24%,transparent),transparent 45%,color-mix(in srgb,var(--ss-s2,var(--primary-color)) 20%,transparent))!important}
:host([data-ss-back=gradient]){background-image:linear-gradient(165deg,color-mix(in srgb,var(--ss-s1,var(--primary-color)) 30%,transparent),color-mix(in srgb,var(--ss-s2,var(--primary-color)) 30%,transparent))!important}
@keyframes ss-aurora{0%{transform:translate(-15%,-10%) rotate(0)}50%{transform:translate(12%,14%) rotate(25deg)}100%{transform:translate(-15%,-10%) rotate(0)}}
:host([data-ss-back=aurora])::before{content:"";position:absolute;inset:-30%;z-index:-1;pointer-events:none;opacity:.42;background:radial-gradient(38% 28% at 30% 25%,var(--ss-s1,var(--primary-color)),transparent),radial-gradient(42% 30% at 70% 60%,var(--ss-s2,var(--primary-color)),transparent),radial-gradient(30% 22% at 35% 88%,var(--ss-s1,var(--primary-color)),transparent);animation:ss-aurora 28s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){:host::before{animation:none!important}}

.ss-row{margin:0 0 4px;margin-inline-start:4px;width:48px;transition:width var(--ha-animation-duration-normal,.2s) ease}
:host([expanded]) .ss-row{width:var(--ha-sidebar-expanded-item-width,248px)}
:host([narrow][expanded]) .ss-row{width:calc(240px - var(--safe-area-inset-left,0px))}
:host([data-ss-shape=tab][expanded]) .ss-row{width:252px;margin-inline-end:0}
.ss-row ha-list-item-button.ss-main,:host([expanded]) .ss-row ha-list-item-button.ss-main,:host([narrow][expanded]) .ss-row ha-list-item-button.ss-main{width:100%;margin:0;border-radius:var(--r)}
.ss-row ha-list-item-button.ss-main.selected::before{display:none}
.ss-row .item-text{color:var(--fg,var(--sidebar-text-color))}
.ss-row ha-icon.ss-ic[slot=start]{color:var(--fg,var(--sidebar-icon-color))}
.ss-row.tinted ha-icon.ss-ic[slot=start]{color:var(--fg,var(--c1))}
.ss-row.act .item-text{color:var(--fg,var(--sidebar-text-color))}
.ss-row.act ha-icon.ss-ic[slot=start]{color:var(--fg,var(--c1))}
.ss-row.hdr .item-text{font-weight:600}
.ss-end{display:flex;align-items:center;gap:6px;pointer-events:none}
:host(:not([expanded])) .ss-end{display:none}
:host([expanded]) .ss-rail{display:none}
.ss-rail{position:absolute;right:2px;top:2px;z-index:2;pointer-events:none;font-size:9px;line-height:13px;padding:0 4px;background:var(--f1);color:var(--ink)}
.ss-row .ss-badge.ss-rail.dot{padding:0;width:9px;height:9px}
.ss-chev{border:0;background:none;padding:6px;margin:-6px;color:var(--fg,var(--sidebar-icon-color));cursor:pointer;display:flex;pointer-events:none;opacity:.8;border-radius:50%}
button.ss-chev{pointer-events:auto}
.ss-chev svg{width:20px;height:20px;fill:currentColor;transition:transform .25s}
.ss-chev.open svg{transform:rotate(180deg)}
.ss-count{font-size:12px;opacity:.85;color:var(--fg,var(--sidebar-text-color))}

.ss-body{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .28s cubic-bezier(.3,.8,.3,1),visibility 0s .28s}
.ss-body.open{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows .28s cubic-bezier(.3,.8,.3,1)}
:host([data-ss-open=none]) .ss-body,:host([data-ss-motion=off]) .ss-body{transition:none!important}
@media (prefers-reduced-motion:reduce){.ss-body{transition:none!important}}
.ss-in{min-height:0;overflow:hidden;position:relative}
:host([expanded]) .ss-in{padding-inline-start:14px}
:host([expanded]) .ss-in::before{content:"";position:absolute;inset-inline-start:14px;top:2px;bottom:8px;width:2px;border-radius:2px;background:linear-gradient(var(--ss-c1,var(--divider-color)),var(--ss-c2,var(--divider-color)));opacity:.7}
:host([expanded]) .ss-in .ss-row{width:calc(100% - 8px)}
@keyframes ss-in{from{opacity:0;transform:translateX(-18px)}}
@keyframes ss-turn{from{opacity:0;transform:rotateX(-80deg)}}
:host([data-ss-open=cascade]) .ss-body.open>.ss-in>*{animation:ss-in .32s both;animation-delay:calc(var(--n,0)*45ms)}
:host([data-ss-open=flip]) .ss-body.open>.ss-in>*{animation:ss-turn .35s both;transform-origin:top;animation-delay:calc(var(--n,0)*45ms)}
:host([data-ss-motion=off]) .ss-in>*{animation:none!important}
@media (prefers-reduced-motion:reduce){.ss-in>*{animation:none!important}}

.ss-search{padding:0 8px 8px}
:host(:not([expanded])) .ss-search{display:none}
.ss-search input{width:100%;box-sizing:border-box;height:36px;border-radius:18px;border:1px solid var(--divider-color);background:color-mix(in srgb,var(--sidebar-text-color) 7%,transparent);color:var(--sidebar-text-color);font:inherit;font-size:14px;padding:0 14px;outline-offset:1px}
.ss-studio{border:0;background:none;color:var(--sidebar-icon-color);width:40px;height:40px;border-radius:50%;cursor:pointer;display:none;align-items:center;justify-content:center;flex:none;margin-inline-end:4px}
:host([expanded]) .ss-studio{display:flex}
.ss-studio:hover{background:color-mix(in srgb,var(--sidebar-text-color) 12%,transparent)}
.ss-studio svg{width:22px;height:22px;fill:currentColor}
`;

export const TABS_CSS = `${hostLook}
:host{--ss-text:var(--app-header-text-color,#fff)}
ha-tab-group-tab.ss-hid,ha-tab-group-tab>.ss-own~ha-icon{display:none}
ha-tab-group-tab>.ss-own{display:inline-flex;vertical-align:middle}.ss-own.wide{margin-inline-end:8px}.ss-own ha-icon{--mdc-icon-size:24px}
.ss-tg{display:flex;align-items:center;height:var(--header-height,56px);padding:0 4px;flex:none}
.ss-tg .ss-row{border-radius:var(--r);cursor:pointer}
:host([data-ss-shape=tab]) .ss-tg .ss-row,:host([data-ss-shape=tab]) .ss-sub .ss-row{--r:12px 12px 2px 2px}
.ss-tb{position:relative;display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border:0;background:none;font:inherit;font-size:var(--ha-font-size-m,14px);font-weight:600;color:var(--fg,inherit);cursor:pointer;text-decoration:none;white-space:nowrap;border-radius:var(--r)}
.ss-tb ha-icon{--mdc-icon-size:20px;display:flex}.ss-tb .ss-pic{width:22px;height:22px}
.ss-tb svg{width:18px;height:18px;fill:currentColor;transition:transform .25s}
.ss-tb[aria-expanded=true] svg{transform:rotate(180deg)}
.ss-tb:focus-visible,.ss-tb:focus-visible{outline:2px solid currentColor;outline-offset:-2px}
.ss-sub{display:flex;gap:6px;align-items:center;height:46px;padding:0 12px 6px;box-sizing:border-box;overflow-x:auto;scrollbar-width:none}
.ss-sub::-webkit-scrollbar{display:none}
.ss-sub .ss-row{flex:none}
.ss-sub .ss-tb{height:34px;font-weight:500}
@keyframes ss-in{from{opacity:0;transform:translateX(-18px)}}
@keyframes ss-turn{from{opacity:0;transform:rotateX(-80deg)}}
:host([data-ss-open=cascade]) .ss-sub .ss-row{animation:ss-in .32s both;animation-delay:calc(var(--n,0)*45ms)}
:host([data-ss-open=flip]) .ss-sub .ss-row{animation:ss-turn .35s both;animation-delay:calc(var(--n,0)*45ms)}
.ss-sub:empty{display:none}
`;

export const FLY_CSS = `${hostLook}
:host{--ss-text:var(--primary-text-color)}
.fly{position:fixed;margin:0;border:0;padding:8px;min-width:190px;max-width:300px;max-height:70vh;overflow:auto;box-sizing:border-box;border-radius:14px;color:var(--primary-text-color);background:var(--ha-card-background,var(--card-background-color,#fff));box-shadow:0 10px 34px rgba(0,0,0,.38),0 0 0 1px color-mix(in srgb,var(--ss-c1,var(--divider-color)) 45%,transparent)}
.fly h3{margin:4px 10px 8px;font-size:13px;font-weight:600;opacity:.75}
@keyframes ss-pop{from{opacity:0;transform:scale(.94)}}
:host(:not([data-ss-motion=off])) .fly:popover-open{animation:ss-pop .15s ease-out}
@media (prefers-reduced-motion:reduce){.fly{animation:none!important}}
.ss-tb{position:relative;display:flex;align-items:center;gap:12px;height:40px;padding:0 12px;text-decoration:none;color:var(--fg,inherit);font-size:14px;font-weight:500;border-radius:var(--r)}
.ss-tb .t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ss-tb ha-icon{--mdc-icon-size:22px;color:var(--fg,var(--c1))}.ss-tb .ss-pic{width:24px;height:24px}
.ss-tb:focus-visible{outline:2px solid var(--c1);outline-offset:-2px}
.ss-row{margin-bottom:2px}
.ss-row:not(.act):hover>.ss-fx{background:color-mix(in srgb,var(--c1) 14%,transparent)}
`;
