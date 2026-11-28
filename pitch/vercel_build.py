CSS = r'''
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1920px;height:1080px;overflow:hidden;background:#0a1f17}
body{font-family:"Geist","Helvetica Neue",sans-serif;color:#edf3ee;-webkit-font-smoothing:antialiased}
.s{position:relative;width:1920px;height:1080px;overflow:hidden;background:#0a1f17}
.s::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:96px 96px;background-position:8px 12px;-webkit-mask-image:radial-gradient(90% 80% at 70% 20%,#000 0%,rgba(0,0,0,.25) 55%,transparent 85%);mask-image:radial-gradient(90% 80% at 70% 20%,#000 0%,rgba(0,0,0,.25) 55%,transparent 85%)}
.b{position:absolute;border-radius:50%;filter:blur(150px)}
.b1{width:900px;height:900px;right:-260px;top:-380px;background:#2bd38a;opacity:.2}
.b2{width:640px;height:640px;left:-240px;bottom:-320px;background:#2bd38a;opacity:.12}
.alt .b1{right:auto;left:-300px;top:-420px}.alt .b2{left:auto;right:-220px}
.b3,.b4,.velo,.grano{display:none}
.in{position:absolute;inset:0;padding:80px 104px 76px}
.top{display:flex;justify-content:space-between;align-items:center;font-family:"Geist Mono",ui-monospace,monospace;font-size:17px;letter-spacing:.06em;text-transform:uppercase;color:rgba(237,243,238,.5);font-weight:400}
.top b{color:#4ee3a2;font-weight:500}
h1{font-weight:600;font-size:92px;line-height:1.0;letter-spacing:-.055em;color:#fff}
h1 i{font-style:normal;color:rgba(237,243,238,.38)}
.sub{font-size:30px;line-height:1.4;color:rgba(237,243,238,.62);font-weight:400;letter-spacing:-.015em}
.g{position:relative;border-radius:16px!important;background:rgba(255,255,255,.025);border:1px solid rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
.g>*{position:relative}
.pill{display:inline-flex;align-items:center;gap:12px;padding:12px 22px;border-radius:999px!important;font-family:"Geist Mono",ui-monospace,monospace;font-size:17px!important;letter-spacing:.02em;color:rgba(237,243,238,.86);background:rgba(255,255,255,.04)}
.dot{width:8px;height:8px;border-radius:50%;background:#4ee3a2;box-shadow:0 0 14px #4ee3a2}
.num{font-weight:600;letter-spacing:-.065em;line-height:.9;color:#fff}
.num u{text-decoration:none;font-size:.36em;letter-spacing:-.02em;color:rgba(237,243,238,.5);font-weight:400;margin-left:.1em}
.et{font-family:"Geist Mono",ui-monospace,monospace;font-size:16px;letter-spacing:.07em;text-transform:uppercase;color:#4ee3a2;font-weight:400}
.f{font-family:"Geist Mono",ui-monospace,monospace;font-size:14px;color:rgba(237,243,238,.38);letter-spacing:0;line-height:1.5}
p{font-size:24px;line-height:1.42;color:rgba(237,243,238,.74);letter-spacing:-.012em}
h3{font-size:32px;font-weight:600;letter-spacing:-.035em;line-height:1.1;color:#fff}
.barra{display:flex;height:60px;border-radius:8px;overflow:hidden;gap:3px}
.barra div{display:flex;align-items:center;padding-left:20px;font-family:"Geist Mono",monospace;font-size:21px;font-weight:500;color:#06201a}
.ley{display:grid;gap:6px}.ley b{font-size:38px;font-weight:600;letter-spacing:-.045em;display:block;color:#fff}.ley span{font-size:19px;color:rgba(237,243,238,.6);line-height:1.35;display:block}
.sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:10px;vertical-align:2px}
.waf{display:grid;grid-template-columns:repeat(20,1fr);gap:9px}.waf i{aspect-ratio:1;border-radius:4px;background:rgba(255,255,255,.08)}.waf i.on{background:#4ee3a2}.waf i.mini{background:linear-gradient(90deg,#fff 0 28%,rgba(255,255,255,.08) 28%)}
.orbe{position:absolute;border-radius:50%}
.pk{height:24px!important;display:flex;align-items:center}.pk b{font-weight:500;color:#06201a;background:#4ee3a2;border-radius:99px;padding:2px 10px;margin-left:10px;letter-spacing:.04em}.pk b.pg{background:transparent;color:#4ee3a2;border:1px solid rgba(78,227,162,.7)}
.a3{padding:26px 30px!important;display:grid;grid-template-columns:54px 1fr;gap:6px;align-items:center}.a3 .an{font-family:'Geist Mono',monospace;font-size:40px;color:rgba(237,243,238,.28);line-height:1}.a3 h3{font-size:34px}.a3 p{font-size:21px;margin-top:8px;color:rgba(237,243,238,.7)}.a3.nos{border-color:rgba(78,227,162,.55);background:rgba(78,227,162,.08)}.a3.nos h3{color:#4ee3a2}.a3.nos .an{color:rgba(78,227,162,.6)}.a3.nos p{color:rgba(237,243,238,.9)}.fx.gris span{color:rgba(237,243,238,.55)}.tt{font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.5);margin-bottom:6px}.fl2{display:grid;grid-template-columns:150px repeat(4,1fr);gap:22px;padding:16px 0 12px;border-top:1px solid rgba(255,255,255,.09);align-items:start}.fl2:first-of-type{border-top:0}.fn{font-size:22px;font-weight:600;color:#fff;letter-spacing:-.02em;padding-top:22px}.pk{font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:rgba(237,243,238,.42);height:18px}.ps h4{font-size:23px;font-weight:600;letter-spacing:-.025em;color:#fff;margin:4px 0 4px}.ps p{font-size:17.5px;line-height:1.32;color:rgba(237,243,238,.6)}
.hw2 .g{padding:22px 34px 10px!important}.hw2 h3{font-size:32px!important}.hw2 .kv.ing{padding:9.5px 0}.hw2 .kv.ing p{font-size:19px}.hueco{border:1.5px dashed rgba(78,227,162,.55);border-radius:16px;display:flex;align-items:center;justify-content:center;text-align:center;background:rgba(78,227,162,.04)}.hueco span{font-family:'Geist Mono',monospace;font-size:14.5px;line-height:1.5;letter-spacing:.04em;text-transform:uppercase;color:rgba(78,227,162,.85)}
.compacto .carril .pt{margin-bottom:10px}.compacto .carril .paso h3{font-size:27px;margin-bottom:6px}.compacto .carril .paso p{font-size:18px;line-height:1.32}.compacto .cn{font-size:16px}
.fx{position:relative;display:flex;align-items:center;justify-content:center}.fx::before{content:'';position:absolute;left:10px;right:16px;top:50%;height:1.5px;background:rgba(237,243,238,.5)}.fx::after{content:'';position:absolute;right:8px;top:50%;margin-top:-6px;border-left:11px solid rgba(237,243,238,.8);border-top:6.5px solid transparent;border-bottom:6.5px solid transparent}.fx span{position:relative;top:-24px;font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.04em;color:#4ee3a2;white-space:nowrap}.vuelta{position:absolute;left:330px;right:330px;top:770px;height:74px;border:1.5px solid rgba(237,243,238,.5);border-top:0;border-radius:0 0 18px 18px;display:flex;align-items:flex-end;justify-content:center}.vuelta::after{content:'';position:absolute;left:-7px;top:-2px;border-bottom:11px solid rgba(237,243,238,.8);border-left:6.5px solid transparent;border-right:6.5px solid transparent}.vuelta span{position:relative;top:13px;background:#0b2119;padding:0 18px;font-family:'Geist Mono',monospace;font-size:16px;letter-spacing:.03em;color:#4ee3a2}
.cmp{display:grid;grid-template-columns:330px 1fr 1fr 1.25fr;gap:26px;align-items:baseline;padding:12px 0;border-top:1px solid rgba(255,255,255,.1)}.cmp.cab{border-top:0;padding:0 0 10px}.cmp.cab span{font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.5)}.cmp b{font-size:22px;font-weight:500;color:rgba(237,243,238,.8);letter-spacing:-.02em}.cmp p{font-size:20px;color:rgba(237,243,238,.66)}.cmp.nos b{color:#4ee3a2}.cmp.nos p{color:#fff}
.kv.ing{grid-template-columns:108px 1fr;padding:8.5px 0;gap:14px}.kv.ing p{font-size:18px;line-height:1.34}.hw .g{padding:30px 38px 18px!important}.hw h3{font-size:36px!important}.hw .kv.ing{grid-template-columns:128px 1fr;padding:14px 0}.hw .kv.ing p{font-size:21px}.hw .kv.ing span{font-size:14.5px}.kv.ing.sim span{color:#4ee3a2}.kv.ing.sim p{color:rgba(237,243,238,.9)}.pipe .nd{font-size:15px;padding:8px 11px}
.rv{position:absolute;left:104px;right:104px;top:238px;height:132px;display:grid;grid-template-columns:1.25fr 1fr .8fr 1.1fr 1.5fr;align-items:center;padding:0 36px;border-color:rgba(78,227,162,.55)!important;background:rgba(78,227,162,.08)!important}.rv>div+div{border-left:1px solid rgba(78,227,162,.25);padding-left:32px}.rv h3{font-size:31px;margin-top:8px;white-space:nowrap}.rv .num{font-size:60px}.rv .num.v{color:#4ee3a2}.rv p{font-size:19px;margin-top:8px;color:rgba(237,243,238,.8);white-space:nowrap}
.rvz{position:absolute;left:104px;right:104px;top:330px;height:150px;display:grid;grid-template-columns:1fr 1.25fr 1.25fr 1.1fr;align-items:center;padding:0 40px;border-color:rgba(78,227,162,.55)!important;background:rgba(78,227,162,.08)!important}.rvz>div+div{border-left:1px solid rgba(78,227,162,.25);padding-left:36px}.rvz .num{font-size:62px;white-space:nowrap}.rvz .num.v{color:#4ee3a2}.rvz .num small{font-size:.42em;letter-spacing:-.02em;font-weight:500;color:rgba(237,243,238,.7);margin-right:.25em}.rvz p{font-size:20px;margin-top:10px;color:rgba(237,243,238,.8);white-space:nowrap}
.rvb{position:absolute;left:104px;right:104px;top:286px;height:150px;display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;padding:0 44px;border-color:rgba(78,227,162,.55);background:rgba(78,227,162,.08)}.rvb>div+div{border-left:1px solid rgba(78,227,162,.25);padding-left:44px}.rvb .num{font-size:66px;white-space:nowrap}.rvb .num.v{color:#4ee3a2}.rvb p{font-size:21px;margin-top:12px;color:rgba(237,243,238,.8);white-space:nowrap}
.rvp{position:absolute;left:104px;right:104px;top:312px;height:618px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.rvp .g{padding:0;display:flex;flex-direction:column;overflow:hidden}.rvp .ph{position:relative;height:330px;background:#0c1f18 center/cover no-repeat;flex:none}.rvp .ph::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,26,20,.96) 0%,rgba(8,26,20,.55) 34%,rgba(8,26,20,0) 68%)}.rvp .ph em{position:absolute;right:14px;top:14px;z-index:1;font-style:normal;font-family:'Geist Mono',monospace;font-size:12.5px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.92);background:rgba(8,26,20,.72);border-radius:99px;padding:5px 12px}.rvp .hd{position:absolute;left:30px;right:20px;bottom:16px;z-index:1}.rvp h3{font-size:36px;white-space:nowrap}.rvp .et{margin-top:7px;font-size:15px}.rvp .bd{padding:10px 30px 28px;display:flex;flex-direction:column;flex:1}.rvp dl{display:grid;grid-template-columns:1fr auto;gap:0;margin:0}.rvp dt,.rvp dd{padding:11px 0;border-bottom:1px solid rgba(255,255,255,.1);margin:0}.rvp dt{font-size:20px;color:rgba(237,243,238,.62);white-space:nowrap}.rvp dd{font-size:24px;font-weight:600;color:#fff;letter-spacing:-.03em;text-align:right}.rvp .rsv{margin-top:auto;align-self:flex-start}
.qi{position:absolute;left:104px;top:168px;width:720px;bottom:76px}.qi .lg0{height:58px;display:block}.qi h1{font-size:84px;margin-top:34px}.qi .sub{font-size:23px;margin-top:22px;white-space:nowrap}.qi .desde{margin-top:24px}.qi .n3{display:grid;grid-template-columns:auto auto auto;justify-content:start;gap:44px;margin-top:44px;padding-top:30px;border-top:1px solid rgba(255,255,255,.16)}.qi .n3 .num{font-size:64px}.qi .n3 .num.v{color:#4ee3a2}.qi .n3 p{font-size:21px;margin-top:10px;color:rgba(237,243,238,.72)}.qi .eq{position:absolute;left:0;bottom:0;display:grid;gap:6px}.qi .eq .et{margin-bottom:6px}.qi .qr0{position:absolute;right:0;bottom:0;text-align:center}.qi .qr0 img{display:block;width:150px;height:150px;border-radius:14px}.qi .qr0 span{display:block;margin-top:8px;font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.05em;color:#4ee3a2}.qi .eq b{font-size:25px;font-weight:600;color:#fff;letter-spacing:-.03em}
.qd{position:absolute;left:880px;right:104px;top:168px;bottom:86px;display:flex;flex-direction:column;gap:18px}.qd .c3d{position:relative;flex:1;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:url(rumen/campo-3d.jpg) 50% 50%/cover;box-shadow:0 24px 60px rgba(0,0,0,.45)}.qd em{position:absolute;left:16px;top:16px;font-style:normal;font-family:'Geist Mono',monospace;font-size:13.5px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.95);background:rgba(8,26,20,.78);border-radius:99px;padding:6px 14px}.qd .caps{display:grid;grid-template-columns:1fr 1fr;gap:18px}.qd .caps img{display:block;width:100%}.qd .caps span{display:block;text-align:center;margin-top:2px;font-family:'Geist Mono',monospace;font-size:13.5px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.6)}
.hxs{position:absolute;left:104px;right:104px;top:300px;height:600px;display:grid;grid-template-columns:1fr 1fr;gap:24px}.hx{position:relative;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,.16);background:#0c1f18}.hx::before{content:'';position:absolute;inset:0;background:var(--im) var(--ps)/var(--sz) no-repeat;filter:saturate(.9) brightness(.92)}.hx::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,26,20,.97) 0%,rgba(8,26,20,.9) 36%,rgba(8,26,20,.35) 62%,rgba(8,26,20,0) 80%),linear-gradient(0deg,rgba(8,26,20,.55) 0%,rgba(8,26,20,0) 35%)}.hx>*{position:relative;z-index:1}.hx em{position:absolute;right:18px;top:18px;font-style:normal;font-family:'Geist Mono',monospace;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:rgba(6,22,17,.72);border-radius:99px;padding:4px 11px}.hx .tx{position:absolute;left:38px;top:36px;bottom:34px;width:470px;display:flex;flex-direction:column;align-items:flex-start}.hx .tg{position:static}.hx h3{font-size:46px;margin-top:26px;line-height:1.02}.hx p{font-size:22px;line-height:1.38;color:rgba(237,243,238,.82);margin-top:6px}.hx h3+p{margin-top:18px}.hx code{display:block;margin-top:22px;font-family:'Geist Mono',monospace;font-size:14.5px;line-height:1.6;color:#4ee3a2}.hx .px{margin-top:auto}.hx .px span{display:block;font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.55)}.hx .px i{display:block;margin-top:8px;font-style:normal;font-size:27px;font-weight:600;letter-spacing:-.03em;color:#4ee3a2}.hx .px strong{display:block;margin-top:8px;font-size:52px;font-weight:600;letter-spacing:-.045em;color:#fff;white-space:nowrap}
.dos .hq{height:590px}.dos .hp{height:310px}.dos .hp b,.dos .hp i{right:38%}.dos .hp i{inset:-40px 38% -40px -40px}.dos .hp em{right:calc(38% + 16px)}.dos .hp u{position:absolute;right:0;top:0;bottom:0;width:38%;background:#0c1f18 center/cover;border-left:1px solid rgba(255,255,255,.18);text-decoration:none}.dos .hp u::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,26,20,.8) 0%,rgba(8,26,20,0) 45%)}.dos .hp u s{position:absolute;left:16px;bottom:14px;z-index:1;text-decoration:none;font-family:'Geist Mono',monospace;font-size:12.5px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.95)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.chips span{font-family:'Geist Mono',monospace;font-size:14px;color:#4ee3a2;border:1px solid rgba(78,227,162,.45);border-radius:99px;padding:5px 12px;background:rgba(78,227,162,.06)}
.prc{position:absolute;left:104px;right:104px;top:372px;height:540px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.prc .g{padding:0;display:flex;flex-direction:column;overflow:hidden}.prc .hp{height:270px;flex:none}.prc .bd{padding:28px 36px 30px;display:flex;flex-direction:column;flex:1}.prc .num{font-size:64px;white-space:nowrap}.prc .num small{font-size:.44em;letter-spacing:-.02em;font-weight:500;color:rgba(237,243,238,.6)}.prc h3{font-size:30px;margin-top:auto}.prc p{font-size:21px;margin-top:8px;color:rgba(237,243,238,.7)}.prc .gra{border-color:rgba(78,227,162,.55);background:rgba(78,227,162,.08)}.prc .gra .num{color:#4ee3a2}.prc .kn{margin-top:12px;font-size:27px;font-weight:600;letter-spacing:-.03em;color:#4ee3a2}
.qrc{position:absolute;right:104px;top:226px;padding:34px 38px 34px;background:rgba(255,255,255,.04)}.qrc .qq{display:flex;gap:38px;margin-top:22px}.qrc .qq>div{width:214px}.qrc img{display:block;width:214px;height:214px;border-radius:16px}.qrc b{display:block;margin-top:18px;font-size:25px;font-weight:600;color:#fff;letter-spacing:-.025em}.qrc span{display:block;margin-top:6px;font-family:'Geist Mono',monospace;font-size:14px;color:rgba(237,243,238,.62);white-space:nowrap}
.tapa{background:#0a1f17}.tapa::before{display:none}.tapa::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,26,20,.98) 0%,rgba(8,26,20,.93) 34%,rgba(8,26,20,.55) 62%,rgba(8,26,20,.18) 100%),linear-gradient(0deg,rgba(8,26,20,.96) 0%,rgba(8,26,20,.5) 26%,rgba(8,26,20,0) 52%),linear-gradient(180deg,rgba(8,26,20,.7) 0%,rgba(8,26,20,0) 26%),url(stock/ganado.jpg) 60% 70%/cover}.tapa .in{z-index:1}
.tt1{margin-top:84px}.tt1 h1{font-size:236px;letter-spacing:-.07em;line-height:.9}.tt1 h1 span{color:#4ee3a2}.tt1 .sig{margin-top:30px;font-size:50px;font-weight:500;letter-spacing:-.04em;color:rgba(237,243,238,.92)}.tt1 .sig b{color:#4ee3a2;font-weight:600}.tt1 p{margin-top:28px;font-size:32px;line-height:1.35;color:#fff;font-weight:500;letter-spacing:-.025em}.tt1 p i{font-style:normal;font-weight:400;color:rgba(237,243,238,.72)}
.pie1{position:absolute;left:104px;right:104px;bottom:72px;display:flex;align-items:flex-end;justify-content:space-between}.pie1 .de span{display:block;font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.6);margin-bottom:14px}.pie1 .de img{display:block;height:52px}.pie1 .der{display:flex;flex-direction:column;align-items:flex-end;gap:22px}.pie1 .svs{display:flex;align-items:flex-start;gap:12px}.pie1 .svs em{align-self:center;margin:0 10px 36px 0;font-style:normal;font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.75)}.pie1 .svs>div{width:92px;text-align:center}.pie1 .svs span{width:92px;height:70px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 8px 22px rgba(0,0,0,.4)}.pie1 .svs img{display:block;max-width:none}.pie1 .svs u{display:block;width:55px;overflow:hidden;line-height:0;text-decoration:none}.pie1 .svs small{display:block;margin-top:8px;line-height:1.35;font-family:'Geist Mono',monospace;font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;color:rgba(237,243,238,.8);white-space:nowrap}.pie1 .eqs{display:flex;gap:18px}.pie1 .eqs .g{display:flex;align-items:center;gap:18px;padding:14px 28px 14px 14px;background:rgba(8,26,20,.62);border-color:rgba(255,255,255,.2)}.pie1 .eqs i{display:block;width:84px;height:84px;border-radius:12px;background:#777 center/170% no-repeat}.pie1 .eqs b{display:block;font-size:25px;font-weight:600;color:#fff;letter-spacing:-.03em}.pie1 .eqs span{display:block;margin-top:6px;font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.05em;text-transform:uppercase;color:#4ee3a2}
.lgr{display:flex;gap:7px;zoom:.74}.lgr span{height:46px;padding:0 13px;border-radius:10px;background:#fff;display:flex;align-items:center;overflow:hidden}.lgr span.sq{padding:0}.lgr img{display:block;height:22px}.lgr span.sq img{height:46px}
.kv.ing{grid-template-columns:118px 1fr;padding:10px 0;gap:16px}.kv.ing span{font-size:13.5px}.kv.ing p{font-size:19px;line-height:1.36;color:rgba(237,243,238,.72)}.kv.ing b{color:#fff;font-weight:500}.pipe{display:flex;align-items:center;margin-top:16px}.pipe .nd{font-family:'Geist Mono',monospace;font-size:16px;letter-spacing:.01em;color:rgba(237,243,238,.9);border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:9px 13px;white-space:nowrap;background:rgba(255,255,255,.03)}.pipe .nd.on{border-color:#4ee3a2;color:#06201a;background:#4ee3a2}.pipe i{flex:1;height:1px;background:rgba(255,255,255,.3);position:relative;min-width:14px}.pipe i::after{content:'';position:absolute;right:0;top:-4px;border-left:7px solid rgba(255,255,255,.5);border-top:4.5px solid transparent;border-bottom:4.5px solid transparent}
.kv{display:grid;grid-template-columns:130px 1fr;gap:18px;padding:13px 0;border-top:1px solid rgba(255,255,255,.1);align-items:baseline}.kv span{font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.06em;text-transform:uppercase;color:rgba(237,243,238,.5)}.kv p{font-size:22px;line-height:1.34;color:rgba(237,243,238,.88)}.fl{position:relative}.fl::before{content:'';position:absolute;left:8px;right:8px;top:50%;height:1px;background:rgba(255,255,255,.3)}.fl::after{content:'';position:absolute;right:6px;top:50%;margin-top:-5px;border-left:9px solid rgba(255,255,255,.5);border-top:5px solid transparent;border-bottom:5px solid transparent}
.portada::before{-webkit-mask-image:linear-gradient(180deg,rgba(0,0,0,.9) 0%,rgba(0,0,0,.35) 55%,transparent 80%);mask-image:linear-gradient(180deg,rgba(0,0,0,.9) 0%,rgba(0,0,0,.35) 55%,transparent 80%)}.horizonte{position:absolute;left:50%;top:860px;width:3600px;height:3600px;margin-left:-1800px;border-radius:50%;background:radial-gradient(circle at 50% 0%,#12382a 0%,#0a1f17 22%);border-top:2px solid rgba(160,255,214,.9)}.horizonte.h2{top:900px;border-top:1px solid rgba(255,255,255,.12);box-shadow:none;background:transparent}.brillo{position:absolute;left:50%;top:560px;width:4200px;height:4200px;margin-left:-2100px;border-radius:50%;pointer-events:none;background:radial-gradient(ellipse 900px 330px at 50% 300px,rgba(78,227,162,.2) 0%,rgba(78,227,162,.08) 50%,rgba(78,227,162,0) 100%),radial-gradient(circle closest-side,rgba(78,227,162,0) 1799px,rgba(78,227,162,.7) 1801px,rgba(78,227,162,.36) 1816px,rgba(78,227,162,.2) 1850px,rgba(78,227,162,.1) 1920px,rgba(78,227,162,.04) 2010px,rgba(78,227,162,0) 2100px)}
.chp{font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.05em;text-transform:uppercase;color:#06201a;background:#4ee3a2;border-radius:999px;padding:3px 11px;margin-left:4px;position:relative}.eje{margin:40px 0 0 194px;display:flex;align-items:center;gap:16px;font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.5)}.eje i{flex:1;height:1px;background:linear-gradient(90deg,rgba(255,255,255,.1),rgba(255,255,255,.35));position:relative}.eje i::after{content:'';position:absolute;right:0;top:-5px;border-left:10px solid rgba(255,255,255,.45);border-top:5.5px solid transparent;border-bottom:5.5px solid transparent}
.carril{display:grid;grid-template-columns:170px 1fr;gap:24px;align-items:start}.cn{font-family:'Geist Mono',monospace;font-size:18px;letter-spacing:.07em;text-transform:uppercase;color:#fff;padding-top:0;line-height:17px}.carril .linea{position:relative}.carril .pt{margin-bottom:16px}.carril .paso h3{font-size:34px;margin-bottom:10px}.carril .paso p{font-size:21px;line-height:1.36;padding-right:14px}
.linea{display:grid;grid-template-columns:repeat(4,1fr);gap:28px}.linea::before{content:'';position:absolute;left:0;right:0;top:8px;height:1px;background:rgba(255,255,255,.18)}.paso{position:relative}.pt{display:flex;align-items:center;gap:14px;margin-bottom:26px}.pd{width:17px;height:17px;border-radius:50%;background:#4ee3a2;box-shadow:0 0 0 6px #0a1f17,0 0 22px rgba(78,227,162,.6)}.pn{font-family:'Geist Mono',monospace;font-size:16px;color:#4ee3a2;background:#0a1f17;padding:0 10px 0 0}.paso h3{font-size:40px;margin-bottom:12px}.paso p{font-size:23px;line-height:1.38}.paso p b{color:#fff;font-weight:500}
.lst .clave{border:1px solid rgba(78,227,162,.45);background:rgba(78,227,162,.07);border-radius:12px;padding:18px 20px;margin:14px -21px 0 -21px}.lst .clave span{padding-left:0}.lst .clave p{color:rgba(237,243,238,.82)}
.diez{display:grid;grid-template-columns:repeat(10,1fr);gap:14px}.diez i{height:74px;border-radius:10px}
.lst{border-top:1px solid rgba(255,255,255,.11)}.lst div{display:grid;grid-template-columns:54px 1fr;align-items:baseline;padding:15px 0;border-bottom:1px solid rgba(255,255,255,.11)}.lst span{font-family:"Geist Mono",monospace;font-size:16px;color:#4ee3a2;letter-spacing:.04em}.lst p{font-size:24px;line-height:1.3;color:rgba(237,243,238,.66)}.lst b{color:#fff;font-weight:500}
.anillo{position:absolute;border-radius:50%;border:1px solid rgba(255,255,255,.1)}
.pq p{font-size:27px;line-height:1.32;color:rgba(237,243,238,.6);padding:15px 0;border-top:1px solid rgba(255,255,255,.1)}.pq p b{color:#fff;font-weight:500}.pq p.fin{color:rgba(237,243,238,.82)}.pq p.fin b{color:#4ee3a2}
.pq{border-bottom:1px solid rgba(255,255,255,.1)}.dos{display:grid;grid-template-columns:1fr 1fr;gap:44px;margin-top:22px}.dos span{font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.07em;text-transform:uppercase;color:rgba(237,243,238,.5)}.dos p{font-size:25px;line-height:1.3;margin-top:8px;color:rgba(237,243,238,.82)}.dos p b{color:#4ee3a2;font-weight:500}
.rb{font-family:'Geist Mono',monospace;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:rgba(237,243,238,.5)}.rb.on{display:inline-block;color:#06201a;background:#4ee3a2;border-radius:99px;padding:5px 14px;font-weight:500}.fu{font-family:'Geist Mono',monospace;font-size:13.5px;line-height:1.5;color:rgba(237,243,238,.42)}.ru{border-top:1px solid rgba(255,255,255,.16);padding-top:26px}.rn{display:grid;grid-template-columns:230px 1fr;gap:22px;align-items:center;margin-top:22px}.rn .num{font-size:104px;line-height:.85}.rn .num u{font-size:.45em;color:#fff;font-weight:600;margin-left:.04em}.rn p{font-size:22px;line-height:1.34;color:rgba(237,243,238,.66)}.rn p b{color:#fff;font-weight:500}.rc{margin-top:24px;font-size:25px;line-height:1.28;letter-spacing:-.02em;color:rgba(237,243,238,.86)}.rc b{color:#4ee3a2;font-weight:500;display:block}.ru .fu{margin-top:18px}
.rh{display:flex;align-items:flex-end;gap:20px;margin-top:20px}.rh .num{font-size:96px;line-height:.82}.rh .num u{font-size:.45em;color:#fff;font-weight:600;margin-left:.04em}.rh span{font-size:34px;font-weight:500;letter-spacing:-.03em;color:#fff;line-height:1;padding-bottom:3px;white-space:nowrap}.rl{margin-top:20px}.rl p{font-size:24px;line-height:1.42;color:rgba(237,243,238,.66);white-space:nowrap}.rl p b{color:#fff;font-weight:500}.rl p i{font-style:normal;color:#4ee3a2;font-weight:500}.rl p.sep{margin-top:12px}.ru .fu{white-space:nowrap}
.fz{border-bottom:1px solid rgba(255,255,255,.14)}.fr{display:grid;grid-template-columns:580px 1fr;gap:40px;padding:13px 0;border-top:1px solid rgba(255,255,255,.14);align-items:start}.fr h3{font-size:30px}.fr p{font-size:20px;margin-top:8px;color:rgba(237,243,238,.6);white-space:nowrap}.sv{display:grid;gap:7px;padding-top:4px}.sv>div{display:grid;grid-template-columns:58px 300px 1fr auto;gap:16px;align-items:center;white-space:nowrap}.sv{gap:8px!important;padding-top:0!important}.lg{width:58px;height:30px;border-radius:7px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden}.lg.no{background:transparent}.lg img{display:block}.lg .rec{display:block;overflow:hidden;line-height:0}.lg .rec img{max-width:none}.sv .ck{display:block}.sv b{font-size:21px;font-weight:500;color:#fff;letter-spacing:-.015em}.sv span{font-size:20px;color:rgba(237,243,238,.62)}.sv em{font-style:normal;font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#4ee3a2}.sv em.no{color:rgba(237,243,238,.45)}.sal{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;padding-top:26px;border-top:1px solid rgba(255,255,255,.14)}.sal h3{font-size:30px;margin-top:12px}.sal p{font-size:20px;margin-top:8px;color:rgba(237,243,238,.62);white-space:nowrap}
.tres{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:16px;padding-top:22px;border-top:1px solid rgba(255,255,255,.14)}.tres h3{font-size:32px}.tres p{font-size:20px;margin-top:10px;color:rgba(237,243,238,.62);white-space:nowrap}.lgs{display:grid;grid-template-columns:repeat(7,1fr);gap:16px;margin-top:16px}.lgs>div>span{height:126px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden}.lgs img{display:block;max-width:none}.lgs i{display:block;overflow:hidden;line-height:0}.lgs em{display:block;margin-top:10px;text-align:center;font-style:normal;font-family:'Geist Mono',monospace;font-size:13.5px;letter-spacing:.06em;text-transform:uppercase;color:rgba(237,243,238,.55)}
.fc{display:grid;grid-template-columns:1fr 1fr 1.5fr;gap:22px;margin-top:18px}.fc .g{padding:34px 38px 30px}.fc h3{font-size:34px}.fc p{font-size:21px;line-height:1.4;margin-top:12px;color:rgba(237,243,238,.66);white-space:nowrap}.ch{display:flex;gap:26px;margin-top:34px}.ch>div{width:122px}.ch span{width:122px;height:106px;border-radius:18px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 10px 28px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.6)}.ch span.pro{background:rgba(78,227,162,.09);box-shadow:inset 0 0 0 1.5px rgba(78,227,162,.55)}.ch img{display:block;max-width:none}.ch i{display:block;overflow:hidden;line-height:0}.ch em{display:block;margin:12px -30px 0;text-align:center;font-style:normal;font-family:'Geist Mono',monospace;font-size:12.5px;letter-spacing:.05em;text-transform:uppercase;color:rgba(237,243,238,.6);white-space:nowrap}
.ps3{display:grid;grid-template-columns:1fr 46px 1fr 46px 1fr;margin-top:88px;align-items:stretch}.ps3 .g{padding:46px 36px 44px}.ps3 .fin .ch{gap:56px}.ps3 .g.fin{border-color:rgba(78,227,162,.5);background:rgba(78,227,162,.06)}.pn3{font-family:'Geist Mono',monospace;font-size:17px;letter-spacing:.06em;color:#4ee3a2}.ps3 h3{font-size:35px;margin-top:22px;white-space:nowrap}.ps3 p{font-size:21px;margin-top:12px;color:rgba(237,243,238,.68);white-space:nowrap}.ps3 .ch{gap:16px;margin-top:56px}.ps3 .ch>div{width:104px}.ps3 .ch span{width:104px;height:96px}.fle{position:relative}.fle::before{content:'';position:absolute;left:9px;right:13px;top:50%;height:1.5px;background:rgba(237,243,238,.45)}.fle::after{content:'';position:absolute;right:8px;top:50%;margin-top:-6px;border-left:10px solid rgba(237,243,238,.75);border-top:6.5px solid transparent;border-bottom:6.5px solid transparent}
.ps3 .ch span{height:128px}.ps3 .ch span.ft{background:#55554f;box-shadow:0 10px 28px rgba(0,0,0,.35),inset 0 0 0 1.5px rgba(78,227,162,.55)}.ru.fo{position:relative;border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:26px 30px 24px;overflow:hidden;background:#0c1f18}.ru.fo::before{content:'';position:absolute;inset:0;background:var(--f) center/cover}.ru.fo::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,26,20,.75) 0%,rgba(8,26,20,0) 30%),linear-gradient(90deg,rgba(8,26,20,.97) 0%,rgba(8,26,20,.93) 58%,rgba(8,26,20,.6) 82%,rgba(8,26,20,.2) 100%)}.ru.fo>*{position:relative;z-index:1}.ru.fo .fu{color:rgba(237,243,238,.6)}.ru.fo .rl p{color:rgba(237,243,238,.8)}.cf{display:grid;grid-template-columns:1fr 40px 1.36fr 40px 1fr 40px .8fr;margin-top:34px;align-items:stretch}.cf .g{display:flex;align-items:center;gap:20px;padding:24px 26px}.cf .g.fin{border-color:rgba(78,227,162,.5);background:rgba(78,227,162,.06)}.cf em{font-style:normal;font-family:'Geist Mono',monospace;font-size:34px;color:rgba(78,227,162,.75)}.cf h3{font-size:28px;white-space:nowrap}.cf p{font-size:18.5px;margin-top:6px;color:rgba(237,243,238,.68);white-space:nowrap}.tk{display:grid;grid-template-columns:300px 1fr;height:214px;border:1px solid rgba(255,255,255,.14);border-radius:22px;overflow:hidden;background:rgba(255,255,255,.03)}.tk .ph{position:relative;background-size:cover;background-position:center}.tk .ph::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,22,17,.85) 0%,rgba(6,22,17,.05) 60%),linear-gradient(270deg,rgba(10,31,23,.55) 0%,rgba(10,31,23,0) 35%)}.tk .ph span{position:absolute;left:24px;bottom:18px;z-index:1;font-size:32px;font-weight:600;letter-spacing:-.03em;color:#fff}.sts{display:grid;grid-template-columns:repeat(4,1fr);padding:36px 30px 0 34px}.st{position:relative;padding-right:16px}.sn{display:flex;align-items:center;gap:10px;height:26px;position:relative}.sn::before{content:'';position:absolute;left:0;right:-0px;top:50%;height:1px;background:rgba(255,255,255,.14);z-index:0}.sn u{width:11px;height:11px;border-radius:50%;background:#0f2a20;box-shadow:inset 0 0 0 2px rgba(237,243,238,.5);z-index:1;text-decoration:none}.st.hot .sn u{background:#4ee3a2;box-shadow:0 0 0 4px rgba(78,227,162,.2)}.sn span{font-family:'Geist Mono',monospace;font-size:14px;color:rgba(237,243,238,.6);background:#10261d;padding:0 8px 0 2px;z-index:1}.tg{font-family:'Geist Mono',monospace;font-size:12.5px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;border-radius:99px;padding:3px 10px;z-index:1;color:#4ee3a2;background:#10261d;box-shadow:inset 0 0 0 1.5px rgba(78,227,162,.6)}.tg.on{color:#06201a;background:#4ee3a2;box-shadow:none}.st h4{font-size:27px;font-weight:600;letter-spacing:-.03em;color:#fff;margin-top:14px}.st p{font-size:19.5px;line-height:1.36;color:rgba(237,243,238,.7);white-space:nowrap}.st h4+p{margin-top:6px}.ps3.mk{margin-top:36px}.ps3.mk .g{padding:32px 32px 30px;height:574px}.ps3.mk h3{margin-top:12px;font-size:33px}.wa{margin-top:22px;border-radius:18px;overflow:hidden;background:#0b141a;box-shadow:0 14px 34px rgba(0,0,0,.4),inset 0 0 0 1px rgba(255,255,255,.08)}.wh{display:flex;align-items:center;gap:12px;padding:12px 16px;background:#202c33}.wh img{width:38px;height:38px}.wh b{display:block;font-size:18px;font-weight:600;color:#e9edef}.wh small{display:block;font-size:13.5px;color:#8696a0}.wb{display:flex;flex-direction:column;gap:10px;padding:18px 14px 20px;height:346px}.wb p{margin:0!important;max-width:86%;padding:10px 14px;border-radius:12px;font-size:18.5px!important;line-height:1.32;color:#e9edef!important;white-space:nowrap}.wb p.o{align-self:flex-end;background:#005c4b;border-top-right-radius:3px}.wb p.i{align-self:flex-start;background:#202c33;border-top-left-radius:3px}.tr{margin-top:22px;display:flex;flex-direction:column;gap:10px}.tr>div{position:relative;padding:11px 16px 12px;border-radius:12px;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}.tr>div.ok{background:rgba(78,227,162,.14);box-shadow:inset 0 0 0 1px rgba(78,227,162,.5)}.tr em{display:block;font-style:normal;font-family:'Geist Mono',monospace;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:rgba(78,227,162,.85)}.tr p{margin-top:4px!important;font-size:19px!important;color:#fff!important}.tr code{display:block;margin-top:4px;font-family:'Geist Mono',monospace;font-size:18px;color:#fff;white-space:nowrap}.tls{margin-top:22px;display:flex;flex-direction:column;gap:11px}.tl{display:flex;align-items:center;gap:16px}.tl>span{flex:none;width:66px;height:66px;border-radius:14px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 8px 20px rgba(0,0,0,.35)}.tl img{display:block;max-width:none}.tl img.ftg{height:96px}.tl i{display:block;overflow:hidden;line-height:0}.tl code{font-family:'Geist Mono',monospace;font-size:19px;color:#4ee3a2}.tl p{margin-top:3px!important;font-size:18.5px!important}.tl>span{width:74px;height:74px}.tls{gap:16px}.tl img.ftg{height:108px}.tl code{font-size:20px}.tl p{font-size:19.5px!important}.tr{gap:13px}.tr>div{padding:14px 18px 15px}.tr p{font-size:20px!important}.tr code{font-size:19px}.wb{height:374px;gap:13px;padding-top:22px}.wb p{font-size:20px!important;padding:11px 15px}.css{display:grid;grid-template-columns:1fr 1fr;gap:16px 20px;margin-top:16px}.cs{display:grid;grid-template-columns:210px 1fr;height:216px;border:1px solid rgba(255,255,255,.14);border-radius:22px;overflow:hidden;background:rgba(255,255,255,.03)}.cs .ph{position:relative;background-size:cover}.cs .ph::after{content:'';position:absolute;inset:0;background:linear-gradient(270deg,rgba(10,31,23,.6) 0%,rgba(10,31,23,0) 40%),linear-gradient(180deg,rgba(6,22,17,.45) 0%,rgba(6,22,17,0) 40%)}.cs .ph .tg{position:absolute;left:16px;top:16px}.cb{padding:24px 28px 0}.cb h4{font-size:30px;font-weight:600;letter-spacing:-.03em;color:#fff}.cb dl{display:grid;grid-template-columns:150px 1fr;gap:9px 0;margin-top:16px;align-items:baseline}.cb dt{font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:rgba(237,243,238,.5);white-space:nowrap}.cb dd{margin:0;font-size:20px;color:rgba(237,243,238,.82);white-space:nowrap}.cb dt.v{color:#4ee3a2}.cb dd.v{color:#fff;font-weight:500}.cs{height:232px}.cb{padding-top:20px}.cb dl{gap:7px 0;margin-top:12px}.cb dt.pz{color:#06201a}.cb dt.pz{justify-self:start;background:#4ee3a2;border-radius:99px;padding:2px 10px;font-weight:500}.cb dd.pz{color:#4ee3a2;font-weight:500}.cb dt.v{color:rgba(237,243,238,.5)}.rd{position:relative;border-radius:16px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}.rd::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(6,22,17,.8) 0%,rgba(6,22,17,0) 50%);border-radius:16px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16)}.rd span{position:absolute;left:18px;bottom:14px;z-index:1;font-size:20px;font-weight:600;letter-spacing:-.02em;color:#fff}.rsv{display:inline-flex;align-items:center;gap:10px;padding:8px 18px;border-radius:999px;background:#4ee3a2;color:#06201a;font-family:'Geist Mono',monospace;font-size:16px;font-weight:500;letter-spacing:.02em;white-space:nowrap}.rsv .dot{background:#06201a!important;box-shadow:none!important}.hqs{position:absolute;left:104px;right:104px;top:290px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.hq{border:1px solid rgba(255,255,255,.14);border-radius:20px;overflow:hidden;background:rgba(255,255,255,.03);height:516px}.hp{position:relative;height:236px;overflow:hidden;background:#555}.hp i{position:absolute;inset:-40px;background-size:cover;background-position:center;filter:blur(26px)}.hp b{position:absolute;inset:0}.hp::after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,26,20,.55) 0%,rgba(8,26,20,0) 40%)}.hp .tg{position:absolute;left:18px;top:16px;z-index:2}.hp em{position:absolute;right:18px;top:16px;z-index:2;font-style:normal;font-family:'Geist Mono',monospace;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:rgba(6,22,17,.7);border-radius:99px;padding:4px 11px}.hb{padding:22px 28px 0}.hb h3{font-size:32px}.hb p{font-size:20px;line-height:1.35;color:rgba(237,243,238,.75);white-space:nowrap}.hb h3+p{margin-top:10px}.hb code{display:block;margin-top:16px;font-family:'Geist Mono',monospace;font-size:14.5px;color:rgba(78,227,162,.9);white-space:nowrap}.pr{display:flex;justify-content:space-between;align-items:baseline;margin-top:20px;padding-top:16px;border-top:1px solid rgba(255,255,255,.14)}.pr span{font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:rgba(237,243,238,.5)}.pr strong{font-size:30px;font-weight:600;letter-spacing:-.03em;color:#fff}.kt{display:grid;grid-template-columns:430px 1fr;gap:40px;align-items:center;padding:0 34px!important}.kt h3{font-size:32px;margin-top:8px;white-space:nowrap}.kt p{font-size:21px;margin-top:4px;color:rgba(237,243,238,.75)}.kt dl{display:grid;grid-template-columns:170px 1fr auto;gap:10px 24px;margin:0;align-items:baseline}.kt dt{font-family:'Geist Mono',monospace;font-size:14px;letter-spacing:.06em;text-transform:uppercase;color:#4ee3a2}.kt dd{margin:0;font-size:20px;color:rgba(237,243,238,.8);white-space:nowrap}.kt dd.u{color:#fff;font-weight:600;text-align:right}.qr{background:#fff;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}.qr #qr img,.qr #qr canvas{width:122px!important;height:122px!important;display:block}.qr span{font-family:'Geist Mono',monospace;font-size:11.5px;letter-spacing:.05em;text-transform:uppercase;color:#06201a}.hp b{-webkit-mask-image:linear-gradient(90deg,transparent 12%,#000 30%,#000 70%,transparent 88%)}.hq:first-child .hp b{-webkit-mask-image:none}.kt{grid-template-columns:380px 1fr 400px;gap:44px}.kt dl{grid-template-columns:140px 1fr auto;gap:10px 18px}.kt dd{font-size:19px}.nf{border-left:1px solid rgba(255,255,255,.14);padding-left:34px}.nf p{font-size:19px;margin-top:5px;white-space:nowrap}.nf .et+p{margin-top:10px}'''
GRANO = '<svg class="grano" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>'
FONDO = '<div class="b b1"></div><div class="b b2"></div><div class="b b3"></div><div class="b b4"></div><div class="velo"></div>' + GRANO

def top(n, t): return f'<div class="top"><span><b>{n}</b>&nbsp;&nbsp;{t}</span><span>Rumen TAC · Trazabilidad Apta Crédito</span></div>'

S1 = f'''<div class="s tapa">
<div class="in">
  <div class="top"><span class="g pill"><span class="dot"></span>Aleph Hackathon Rosario · Track Finanzas</span><span>28 · 11 · 2026</span></div>
  <div class="tt1">
    <h1>Rumen <span>TAC</span></h1>
    <div class="sig"><b>T</b>razabilidad <b>A</b>pta <b>C</b>rédito</div>
    <p>Crédito al ritmo del campo.<br><i>Hacienda y grano, a la vista de quien presta.</i></p>
  </div>
  <div class="pie1">
    <div class="de"><span>Un producto de</span><img src="logos/rumen360.png"></div>
    <div class="der">
      <div class="svs"><em>Se conecta con</em>
        <div><span><u><img src="logos/arca.png" style="height:19px"></u></span><small>ARCA</small></div>
        <div><span><img src="logos/bcra.svg" style="height:52px"></span><small>Banco Central</small></div>
        <div><span><img src="logos/senasa.jpg" style="height:50px"></span><small>SENASA</small></div>
        <div><span><img src="logos/copernicus240.png" style="width:66px"></span><small>Copernicus</small></div>
        <div><span><img src="logos/nasa.svg" style="height:52px"></span><small>NASA</small></div>
        <div><span><img src="logos/bfa.svg" style="height:48px"></span><small>Blockchain<br>Federal</small></div>
        <div><span><img src="logos/whatsapp.svg" style="height:46px"></span><small>WhatsApp</small></div>
      </div>
      <div class="eqs">
        <div class="g"><i style="background-image:url(renders/caravana.png)"></i><div><b>Caravana inteligente</b><span>Mide la hacienda</span></div></div>
        <div class="g"><i style="background-image:url(renders/sonda-cabezal.png)"></i><div><b>Sonda de silobolsa</b><span>Mide el grano</span></div></div>
      </div>
    </div>
  </div>
</div></div>'''

SI = f'''<div class="s">{FONDO}
<div class="in">
  {top('00','Quiénes somos')}
  <div class="qi">
    <img class="lg0" src="logos/rumen360.png">
    <h1>Ya estamos<br><i>en el campo.</i></h1>
    <div class="sub">Gestión ganadera que se carga por WhatsApp: audio, foto o planilla.</div>
    <div class="desde"><span class="rsv"><span class="dot" style="background:#06201a;box-shadow:none"></span>En el mercado hace dos meses</span></div>
    <div class="n3">
      <div><div class="num">1.488</div><p>registrados</p></div>
      <div><div class="num">862</div><p>campos</p></div>
      <div><div class="num v">147.621</div><p>cabezas</p></div>
    </div>
    <div class="eq"><div class="et">El equipo</div><b>Santiago Martínez Burgos</b><b>Jorge Ochipinti</b><b>Santiago Rodríguez Gramajo</b></div>
    <div class="qr0"><img src="logos/qr-rumen360.svg"><span>rumen360.com</span></div>
  </div>
  <div class="qd">
    <div class="c3d"><em>Campo 3D · cada animal, en su potrero</em></div>
    <div class="caps"><div><img src="rumen/panel.png"><span>Panel del campo</span></div><div><img src="rumen/analisis.png"><span>Análisis del rodeo</span></div></div>
  </div>
  <div class="f" style="position:absolute;right:104px;bottom:40px">Rumen360, 28/11/2026</div>
</div></div>'''

S2 = f'''<div class="s alt">{FONDO}
<div class="in">
  {top('01','El problema')}
  <h1 style="margin-top:44px;font-size:84px">El crédito para crecer existe.<br><i>Casi nadie lo consigue.</i></h1>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:96px;margin-top:40px;align-items:start">
    <div>
      <div class="rb">Todo el campo</div>
      <div style="display:flex;align-items:flex-end;gap:30px;margin-top:22px">
        <div class="num" style="font-size:180px;color:#4ee3a2;line-height:.78">16</div>
        <div style="font-size:36px;line-height:1.14;font-weight:500;letter-spacing:-.035em;color:#fff;padding-bottom:2px">de cada 100 productores<br>tienen crédito en un banco.</div>
      </div>
      <div style="margin-top:34px;height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden"><div style="width:16%;height:100%;background:#4ee3a2;border-radius:99px"></div></div>
      <div class="fu" style="margin-top:14px">39.000 de 250.000 explotaciones · Bichos de Campo, 14/08/2026</div>
    </div>
    <div>
      <div class="rb">Por qué</div>
      <div class="pq" style="margin-top:14px">
        <p>El que presta <b>no puede ver</b> el grano ni los animales.</p>
        <p>Para cubrirse, <b>pide garantías</b>: avales, antigüedad, bienes fijos.</p>
        <p>La mayoría de los productores <b>no las tiene</b>.</p>
      </div>
    </div>
  </div>
  <div style="position:absolute;left:104px;right:104px;bottom:44px;display:grid;grid-template-columns:1fr 1fr;gap:40px">
    <div class="ru fo" style="--f:url(stock/ganado.jpg)">
      <div class="rb on">Ganadería</div>
      <div class="rh"><div class="num">440</div><span>productores</span></div>
      <div class="rl">
        <p>Tomaron en dos años el crédito del Estado en kilos de novillo.</p>
        <p><b>Ninguno dejó de pagar.</b></p>
        <p class="sep">El ganadero recría sus hembras en vez de comprar vientres.</p>
        <p><i>El rodeo no escala.</i></p>
      </div>
      <div class="fu">BICE, vía Bichos de Campo, 03/09/2026 · Entrevistas a productores de Rumen360, 147.621 cabezas</div>
    </div>
    <div class="ru fo" style="--f:url(stock/soja.jpg)">
      <div class="rb on">Agricultura</div>
      <div class="rh"><div class="num">70<u>%</u></div><span>del área agrícola</span></div>
      <div class="rl">
        <p>Se siembra en campo alquilado.</p>
        <p><b>El que produce no tiene tierra para hipotecar.</b></p>
        <p class="sep">El agricultor vende el grano en cosecha para hacerse de plata.</p>
        <p><i>Cuando menos vale.</i></p>
      </div>
      <div class="fu">Bolsa de Comercio de Rosario, vía Agrofy News, 25/08/2025 · Infocampo, 03/12/2025</div>
    </div>
  </div>
</div></div>'''

S3 = f'''<div class="s">{FONDO}
<div class="in">
  {top('02','Qué hacemos')}
  <h1 style="margin-top:44px;font-size:70px">Le llevamos un productor ya calificado a quien presta.<br><i>Y le mostramos su garantía todos los días.</i></h1>
  <div class="ps3">
    <div class="g">
      <div class="pn3">01</div>
      <h3>Calificamos al productor</h3>
      <p>Quién es, qué debe y qué tiene declarado.</p>
      <div class="ch">
        <div><span><i style="width:66px"><img src="logos/arca.png" style="height:23px"></i></span><em>ARCA</em></div>
        <div><span><img src="logos/bcra.svg" style="height:76px"></span><em>Banco Central</em></div>
        <div><span><img src="logos/senasa.jpg" style="height:70px"></span><em>SENASA</em></div>
      </div>
    </div>
    <div class="fle"></div>
    <div class="g">
      <div class="pn3">02</div>
      <h3>Medimos su garantía</h3>
      <p>Hacienda y grano, medidos todos los días.</p>
      <div class="ch">
        <div><span class="ft"><img src="renders/sonda-cabezal.png" style="height:150px;margin-top:-6px"></span><em>Sonda</em></div>
        <div><span class="ft"><img src="renders/caravana.png" style="height:150px"></span><em>Caravana</em></div>
        <div><span><img src="logos/copernicus240.png" style="width:88px"></span><em>Copernicus</em></div>
        <div><span><img src="logos/nasa.svg" style="height:72px"></span><em>NASA</em></div>
      </div>
    </div>
    <div class="fle"></div>
    <div class="g fin">
      <div class="pn3">03</div>
      <h3>Lo llevamos a quien presta</h3>
      <p>Cotización sellada y seguimiento por WhatsApp.</p>
      <div class="ch">
        <div><span><img src="logos/bfa.svg" style="height:64px"></span><em>Blockchain Federal</em></div>
        <div><span><img src="logos/whatsapp.svg" style="height:64px"></span><em>WhatsApp</em></div>
      </div>
    </div>
  </div>
</div></div>'''

SP = f'''<div class="s">{FONDO}
<div class="in">
  {top('04','Cómo vive el producto')}
  <h1 style="margin-top:40px;font-size:68px">El agente conversa.<br><i>Los datos se los da el servidor MCP.</i></h1>
  <div class="ps3 mk">
    <div class="g">
      <div class="pn3" style="text-transform:uppercase">Dónde se usa</div>
      <h3>WhatsApp</h3>
      <div class="wa">
        <div class="wh"><img src="logos/whatsapp.svg"><div><b>Rumen TAC</b><small>en línea</small></div></div>
        <div class="wb">
          <p class="o">¿Cómo está la bolsa del lote 3?</p>
          <p class="i">Está bien. CO2 2,1 % y humedad 62 %.<br>Sin riesgo.</p>
          <p class="o">Avisame si cambia.</p>
          <p class="i">Dale. La miro todos los días.</p>
        </div>
      </div>
    </div>
    <div class="fle"></div>
    <div class="g fin">
      <div class="pn3" style="text-transform:uppercase">Quién contesta</div>
      <h3 style="color:#4ee3a2">El agente</h3>
      <div class="tr">
        <div><em>Recibe la pregunta</em><p>«¿Cómo está la bolsa del lote 3?»</p></div>
        <div><em>Llama al servidor MCP</em><code>leer_sonda(lote 3)</code></div>
        <div><em>Recibe el dato</em><code>co2 2,1 % · humedad 62 %</code></div>
        <div><em>El código aplica la regla</em><code>CO2 menor a 4 % → sin riesgo</code></div>
        <div class="ok"><em>Contesta</em><p>«Está bien. Sin riesgo.»</p></div>
      </div>
    </div>
    <div class="fle"></div>
    <div class="g">
      <div class="pn3" style="text-transform:uppercase">De dónde salen los datos</div>
      <h3>Servidor MCP</h3>
      <div class="tls" style="zoom:.72;margin-top:26px"><div class="tl"><span><img class="ftg" src="renders/sonda-cabezal.png"></span><div><code>leer_sonda</code><p>CO2 y humedad de la bolsa.</p></div></div><div class="tl"><span><img class="ftg" src="renders/caravana.png"></span><div><code>leer_caravana</code><p>Posición y actividad del animal.</p></div></div><div class="tl"><span><img src="logos/copernicus240.png" style="width:50px"></span><div><code>imagen_satelital</code><p>La bolsa en su lote.</p></div></div><div class="tl"><span><i style="width:44px"><img src="logos/arca.png" style="height:15px"></i></span><div><code>consultar_padron</code><p>Quién es el productor.</p></div></div><div class="tl"><span><img src="logos/bcra.svg" style="height:46px"></span><div><code>consultar_deudas</code><p>Qué debe en el sistema financiero.</p></div></div><div class="tl"><span><img src="logos/senasa.jpg" style="height:44px"></span><div><code>consultar_senasa</code><p>RENSPA y DT-e que ya carga en Rumen360.</p></div></div><div class="tl"><span><img src="logos/bfa.svg" style="height:40px"></span><div><code>sellar_cotizacion</code><p>Sello en Blockchain Federal.</p></div></div></div>
    </div>
  </div>
  <div style="position:absolute;left:104px;right:104px;bottom:54px;display:flex;align-items:center;gap:24px">
    <span class="g pill"><span class="dot"></span>Abierto</span>
    <div style="font-size:23px;color:rgba(237,243,238,.8);white-space:nowrap">El agente de un banco se conecta al mismo servidor MCP y consulta la misma garantía.</div>
  </div>
</div></div>'''

S4 = f'''<div class="s alt">{FONDO}
<div class="in">
  {top('03','Cómo funciona')}
  <h1 style="margin-top:40px;font-size:68px">Nosotros llevamos la cotización.<br><i>Un banco o un privado pone la plata.</i></h1>
  <div class="cf">
    <div class="g"><em>1</em><div><h3>El productor</h3><p>Pide el crédito por WhatsApp.</p></div></div><div class="fle"></div>
    <div class="g fin"><em>2</em><div><h3 style="color:#4ee3a2">Nosotros</h3><p>Verificamos, cotizamos y negociamos el plazo.</p></div></div><div class="fle"></div>
    <div class="g"><em>3</em><div><h3>Banco o privado</h3><p>Aprueba y pone la plata.</p></div></div><div class="fle"></div>
    <div class="g"><em>4</em><div><h3>El productor</h3><p>Recibe la plata.</p></div></div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:30px"><div class="rb">Cuatro casos · el crédito se paga con lo que el campo produce</div><div class="fu" style="white-space:nowrap">Plazos: productor de Rumen360 (hacienda) · Banco Provincia, La Nación 11/03/2025, y Comafi, Forbes Argentina 2026 (grano)</div></div>
  <div class="css"><div class="cs"><div class="ph" style="background-image:url(stock/ganado.jpg);background-position:62% 70%"><b class="tg on">Ganadería</b></div><div class="cb"><h4>Comprar vientres</h4><dl><dt>Entra la plata</dt><dd>Al comprar las vacas.</dd><dt>Garantía</dt><dd>Cada vaca en garantía, con su caravana.</dd><dt class="v">Se paga</dt><dd class="v">Con los terneros de cada año.</dd><dt class="pz">Plazo</dt><dd class="pz">Cinco años o más.</dd></dl></div></div><div class="cs"><div class="ph" style="background-image:url(stock/ternero.jpg);background-position:55% 60%"><b class="tg on">Ganadería</b></div><div class="cb"><h4>Sumar kilos al novillo</h4><dl><dt>Entra la plata</dt><dd>Para el corral y la alimentación.</dd><dt>Garantía</dt><dd>Cada animal en garantía, con su caravana.</dd><dt class="v">Se paga</dt><dd class="v">Al vender el novillo, con más kilos.</dd><dt class="pz">Plazo</dt><dd class="pz">Unos 200 días, de 360 a 500 kilos.</dd></dl></div></div><div class="cs"><div class="ph" style="background-image:url(stock/silobolsa.jpg);background-position:center"><b class="tg on">Agricultura</b></div><div class="cb"><h4>Guardar el grano</h4><dl><dt>Entra la plata</dt><dd>Con el grano ya embolsado.</dd><dt>Garantía</dt><dd>La bolsa, vigilada por sonda y satélite.</dd><dt class="v">Se paga</dt><dd class="v">Al vender, cuando el precio sirve.</dd><dt class="pz">Plazo</dt><dd class="pz">De seis meses a un año.</dd></dl></div></div><div class="cs"><div class="ph" style="background-image:url(stock/soja.jpg);background-position:center 70%"><b class="tg on">Agricultura</b></div><div class="cb"><h4>Sembrar</h4><dl><dt>Entra la plata</dt><dd>Antes de la siembra.</dd><dt>Garantía</dt><dd>El cultivo en pie, seguido por satélite.</dd><dt class="v">Se paga</dt><dd class="v">Con la cosecha.</dd><dt class="pz">Plazo</dt><dd class="pz">De 180 a 270 días, hasta la cosecha.</dd></dl></div></div></div>
  <div style="position:absolute;left:104px;right:104px;bottom:28px;display:flex;justify-content:space-between;align-items:center">
    <div style="display:flex;align-items:center;gap:20px"><span class="g pill"><span class="dot"></span>El plazo se negocia</span><div style="font-size:22px;color:rgba(237,243,238,.85);white-space:nowrap">Lo acordamos con quien presta según el ciclo de cada producción.</div></div>
    <div style="font-size:25px;color:#4ee3a2;font-weight:500">El campo crece sin vender lo propio.</div>
  </div>
</div></div>'''

SH = f'''<div class="s">{FONDO}
<div class="in" style="padding-top:70px">
  {top('05','El hardware')}
  <h1 style="margin-top:30px;font-size:76px">Dos equipos que <span style="color:#4ee3a2">miden la garantía.</span></h1>
  <div style="display:flex;align-items:center;gap:22px;margin-top:12px"><div class="sub" style="font-size:27px">Diseñados pieza por pieza y listos para fabricar.</div></div>
  <div class="hxs">
    <div class="hx" style="--im:url(renders/sonda-en-silobolsa.png);--ps:-250px -330px;--sz:auto 215%"><div class="tx"><span class="tg on">Grano</span><h3>Sonda de silobolsa</h3><p>Mide CO2 y humedad dentro de la bolsa.</p><p>Avisa antes de que el grano se deteriore.</p><code>ESP32-C3 · LoRaWAN 915 MHz · STC31-C · SHT45</code><div class="px"><span>Precio</span><strong>USD 127</strong><i>51 kg de novillo</i></div></div></div>
    <div class="hx" style="--im:url(renders/caravana.png);--ps:150px 42%;--sz:auto 135%"><div class="tx"><span class="tg on">Hacienda</span><h3>Caravana inteligente</h3><p>Va en la oreja, con el número oficial del animal.</p><p>Informa dónde está, cuánto se mueve<br>y su temperatura.</p><p>Pesa entre 50 y 60 g (estimado).</p><code>nRF52840 · LoRaWAN 915 MHz · GNSS<br>acelerómetro · temperatura</code><div class="px"><span>Precio</span><strong>USD 78</strong><i>31 kg de novillo</i></div></div></div>
  </div>
  <div style="position:absolute;left:104px;right:104px;bottom:56px;display:grid;grid-template-columns:1fr;gap:24px;height:92px">
    <div class="g" style="display:flex;align-items:center;justify-content:space-between;gap:40px;padding:0 44px"><div class="et" style="white-space:nowrap">Qué necesita el campo</div><p style="font-size:22px;white-space:nowrap;display:flex;align-items:center;gap:12px"><span class="dot"></span>La antena del kit, con luz e internet.</p><p style="font-size:22px;white-space:nowrap;display:flex;align-items:center;gap:12px"><span class="dot"></span>Equipos a batería y panel solar.</p><p style="font-size:22px;white-space:nowrap;display:flex;align-items:center;gap:12px"><span class="dot"></span>Sin señal de celular.</p></div>
  </div>
  <div class="f" style="position:absolute;right:104px;bottom:22px">Novillo en Cañuelas: $ 4.061 por kilo vivo (Mercado Agroganadero, 27/11/2026) · Dólar Banco Nación, venta: $ 1.625</div>
</div></div>'''

SA = f'''<div class="s alt">{FONDO}
<div class="in">
  {top('06','Arquitectura')}
  <h1 style="margin-top:50px;font-size:76px">Del sensor al productor, <i>pieza por pieza.</i></h1>
  <div style="position:absolute;left:104px;right:104px;top:312px"><svg viewBox="0 0 1712 530" width="1712" height="530"><defs><marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgba(237,243,238,.75)"/></marker></defs><rect x="0" y="34" width="340" height="486" rx="18" fill="rgba(255,255,255,.012)" stroke="rgba(78,227,162,.5)" stroke-width="1" stroke-dasharray="5 7"/><text x="22" y="20" font-family="Geist Mono" font-size="15" letter-spacing="1.2" fill="#4ee3a2">CAMPO · SIMULADO HOY</text><rect x="380" y="34" width="400" height="486" rx="18" fill="rgba(255,255,255,.012)" stroke="rgba(255,255,255,.13)" stroke-width="1" stroke-dasharray="5 7"/><text x="402" y="20" font-family="Geist Mono" font-size="15" letter-spacing="1.2" fill="rgba(237,243,238,.55)">RED</text><rect x="820" y="34" width="470" height="486" rx="18" fill="rgba(255,255,255,.012)" stroke="rgba(255,255,255,.13)" stroke-width="1" stroke-dasharray="5 7"/><text x="842" y="20" font-family="Geist Mono" font-size="15" letter-spacing="1.2" fill="rgba(237,243,238,.55)">PLATAFORMA</text><rect x="1330" y="34" width="382" height="486" rx="18" fill="rgba(255,255,255,.012)" stroke="rgba(255,255,255,.13)" stroke-width="1" stroke-dasharray="5 7"/><text x="1352" y="20" font-family="Geist Mono" font-size="15" letter-spacing="1.2" fill="rgba(237,243,238,.55)">SALIDAS</text><rect x="28" y="96" width="284" height="116" rx="12" fill="rgba(78,227,162,.12)" stroke="#4ee3a2" stroke-width="1.5"/><text x="170.0" y="150.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Sonda de silobolsa</text><text x="170.0" y="174.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">ESP32-C3 · STC31-C · SHT45</text><rect x="28" y="342" width="284" height="116" rx="12" fill="rgba(78,227,162,.12)" stroke="#4ee3a2" stroke-width="1.5"/><text x="170.0" y="396.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Caravana inteligente</text><text x="170.0" y="420.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">nRF52840 · MAX-M10S · TMP117</text><rect x="404" y="232" width="166" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="487.0" y="273.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Gateway</text><text x="487.0" y="297.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">LoRaWAN AU915</text><rect x="594" y="232" width="162" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="675.0" y="273.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">ChirpStack</text><text x="675.0" y="297.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">servidor de red</text><rect x="846" y="232" width="190" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="941.0" y="273.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Mosquitto</text><text x="941.0" y="297.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">MQTT</text><rect x="1072" y="232" width="194" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="1169.0" y="273.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">API</text><text x="1169.0" y="297.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">verifica cada firma</text><rect x="846" y="74" width="420" height="82" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="1056.0" y="111.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Fuentes externas</text><text x="1056.0" y="135.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">Sentinel-1 y 2 · ARCA · SENASA</text><rect x="1072" y="404" width="194" height="82" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="1169.0" y="441.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Base de datos</text><text x="1169.0" y="465.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">lecturas y certificados</text><rect x="1356" y="96" width="330" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="1521.0" y="137.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Hash en blockchain</text><text x="1521.0" y="161.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">certificado sellado</text><rect x="1356" y="232" width="330" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="1521.0" y="273.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Agente por MCP</text><text x="1521.0" y="297.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">en la web y por WhatsApp</text><rect x="1356" y="368" width="330" height="90" rx="12" fill="rgba(255,255,255,.035)" stroke="rgba(255,255,255,.22)" stroke-width="1.5"/><text x="1521.0" y="409.0" text-anchor="middle" font-family="Geist" font-weight="500" font-size="21" fill="#fff" letter-spacing="-.3">Plataforma web</text><text x="1521.0" y="433.0" text-anchor="middle" font-family="Geist Mono" font-size="13.5" fill="rgba(237,243,238,.58)">productor y quien presta</text><path d="M312 154 H358 V262 H402" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M312 400 H358 V292 H402" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M570 277 H592" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M756 277 H844" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M1036 277 H1070" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M1169 156 V230" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M1169 322 V402" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M1266 262 H1312 V141 H1354" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M1266 277 H1354" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/><path d="M1266 292 H1312 V413 H1354" fill="none" stroke="rgba(237,243,238,.5)" stroke-width="1.5" marker-end="url(#fa)"/></svg></div>
  <div style="position:absolute;left:104px;right:104px;bottom:60px;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid rgba(255,255,255,.12);padding-top:18px">
    <div class="f" style="font-size:16px;color:rgba(237,243,238,.7)"><span style="color:#4ee3a2">■</span> Simulado hoy: Wokwi (sonda) y Renode (caravana). En el simulador, el enlace LoRa se reemplaza por WiFi simulado.</div>
    <div class="f" style="font-size:16px;color:rgba(237,243,238,.7)">Herramientas: <b style="color:#fff;font-weight:500">PlatformIO</b> · <b style="color:#fff;font-weight:500">wokwi-cli</b> · <b style="color:#fff;font-weight:500">KiCad</b></div>
  </div>
</div></div>'''

S5 = f'''<div class="s">{FONDO}
<div class="in">
  {top('06','Ya está pasando')}
  <h1 style="margin-top:30px;font-size:80px">No es una idea. <i>Ya está pasando.</i></h1>
  <div style="position:absolute;left:104px;top:262px;display:flex;align-items:center;gap:20px"><span class="rsv" style="font-size:18px;padding:11px 22px"><span class="dot" style="background:#06201a;box-shadow:none"></span>Ya nos reservaron 4 productores</span></div>
  <div style="position:absolute;left:104px;right:104px;bottom:354px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px;height:332px">
    <div class="g" style="padding:24px 28px;display:flex;flex-direction:column">
      <div class="et">Brasil · hacienda · 2026</div>
      <div class="num" style="font-size:52px;margin-top:26px">R$ 100.000</div>
      <p style="font-size:18.5px;margin-top:10px">prestados contra diez vacas lecheras con collares de sensores, registrado en B3.</p>
      <div class="lgr" style="margin-top:auto"><span><img src="logos/b3.svg" style="height:20px"></span><span><img src="logos/cowmed.png" style="height:31px"></span></div>
      <div class="f" style="margin-top:12px">Decrypt, 23/07/2026</div>
    </div>
    <div class="g" style="padding:24px 28px;display:flex;flex-direction:column">
      <div class="et">Argentina · grano · 2024</div>
      <div class="num" style="font-size:52px;margin-top:26px">USD 600.000</div>
      <p style="font-size:18.5px;margin-top:10px">prestó Galicia contra 19 silobolsas monitoreadas por SiloReal, que ya informa 80 créditos.</p>
      <div class="lgr" style="margin-top:auto"><span style="padding:0;background:#ff6600"><img src="logos/galicia.png" style="height:34px"></span><span class="sq"><img src="logos/siloreal.png"></span></div>
      <div class="f" style="margin-top:12px;white-space:nowrap;letter-spacing:-.02em">Agrofy, 14/03/2024 · Forbes Argentina, 10/2026</div>
    </div>
    <div class="g" style="padding:24px 28px;display:flex;flex-direction:column">
      <div class="et">Argentina · warrants · 2025</div>
      <div class="num" style="font-size:52px;margin-top:26px">USD 2.079 M</div>
      <p style="font-size:18.5px;margin-top:10px">emitidos en un año, récord: 93 % más que en 2024.</p>
      <div class="lgr" style="margin-top:auto"><span><img src="logos/argentina.svg" style="height:24px"></span></div>
      <div class="f" style="margin-top:12px">SAGyP, vía Infocampo, 29/01/2026</div>
    </div>
    <div class="g" style="padding:24px 28px;display:flex;flex-direction:column">
      <div class="et">Argentina · hacienda · 2026</div>
      <div class="num" style="font-size:52px;margin-top:26px">60 meses</div>
      <p style="font-size:18.5px;margin-top:10px">de plazo, en dólares y con el rodeo como garantía: el Crédito Ganadero Garantizado.</p>
      <div class="lgr" style="margin-top:auto"><span><img src="logos/nera.png" style="height:30px"></span><span class="sq"><img src="logos/siloreal.png"></span><span style="padding:0;background:#ff6600"><img src="logos/galicia.png" style="height:34px"></span></div>
      <div class="f" style="margin-top:12px">Bichos de Campo, 17/03/2026</div>
    </div>
  </div>
  <div class="g" style="position:absolute;left:104px;right:104px;bottom:56px;padding:22px 32px 20px">
    <div class="cmp cab"><span style="color:#4ee3a2">En qué nos diferenciamos</span><span>Quién trae al productor</span><span>Qué recibe quien presta</span><span>Cómo se sigue la garantía</span></div>
    <div class="cmp"><b>SiloReal, con Nera y Galicia</b><p>El banco, con sus propios clientes.</p><p>La verificación de un cliente que ya tiene.</p><p>Caravana obligatoria, foto y DT-e. Los sensores son opcionales.</p></div>
    <div class="cmp nos"><b>Nosotros</b><p>Nosotros: se lo llevamos a un banco o a un privado.</p><p>Un cliente nuevo, con la cotización y el legajo ya armados.</p><p>Sensor en cada animal y bolsa en garantía, todo el tiempo.</p></div>
    <div class="f" style="margin-top:6px">SiloReal: Forbes Argentina, 10/2026 · Crédito Ganadero Garantizado: Bichos de Campo, 17/03/2026</div>
  </div>
</div></div>'''

SR = f'''<div class="s alt">{FONDO}
<div class="in">
  {top('07','Ya nos reservaron')}
  <h1 style="margin-top:34px;font-size:80px">Cuatro productores <i>ya reservaron su kit.</i></h1>
  <div class="sub" style="margin-top:16px;font-size:28px">Reservaron hoy, cuando les contamos el proyecto: cuatro kits hacienda, 40 caravanas inteligentes.</div>
  <div class="rvp"><div class="g"><div class="ph" style="background-image:url(sat/octavio.jpg)"><em>Su campo, por satélite</em><div class="hd"><h3>Octavio Intropido</h3><div class="et">Buenos Aires</div></div></div><div class="bd"><dl><dt>Campos</dt><dd>2</dd><dt>Cabezas</dt><dd>245</dd><dt>Usa Rumen360 desde</dt><dd>09/2026</dd></dl><span class="rsv"><span class="dot" style="background:#06201a;box-shadow:none"></span>Reservó 1 kit hacienda</span></div></div><div class="g"><div class="ph" style="background-image:url(sat/juan.jpg)"><em>Su campo, por satélite</em><div class="hd"><h3>Juan Bortairy</h3><div class="et">Entre Ríos</div></div></div><div class="bd"><dl><dt>Campos</dt><dd>2</dd><dt>Cabezas</dt><dd>338</dd><dt>Usa Rumen360 desde</dt><dd>10/2026</dd></dl><span class="rsv"><span class="dot" style="background:#06201a;box-shadow:none"></span>Reservó 1 kit hacienda</span></div></div><div class="g"><div class="ph" style="background-image:url(sat/caranegra.jpg)"><em>Su campo, por satélite</em><div class="hd"><h3>La Cara Negra</h3><div class="et">Buenos Aires</div></div></div><div class="bd"><dl><dt>Campos</dt><dd>4</dd><dt>Cabezas</dt><dd>2.364</dd><dt>Usa Rumen360 desde</dt><dd>09/2026</dd></dl><span class="rsv"><span class="dot" style="background:#06201a;box-shadow:none"></span>Reservó 1 kit hacienda</span></div></div><div class="g"><div class="ph" style="background-image:url(sat/mariano.jpg)"><em>Su campo, por satélite</em><div class="hd"><h3>Mariano Lanz</h3><div class="et">Corrientes</div></div></div><div class="bd"><dl><dt>Campos</dt><dd>1</dd><dt>Cabezas</dt><dd>10.927</dd><dt>Usa Rumen360 desde</dt><dd>09/2026</dd></dl><span class="rsv"><span class="dot" style="background:#06201a;box-shadow:none"></span>Reservó 1 kit hacienda</span></div></div></div>
  <div style="position:absolute;left:104px;right:104px;bottom:66px;display:flex;align-items:center;justify-content:space-between;gap:24px"><div style="display:flex;align-items:center;gap:20px"><span class="pill" style="white-space:nowrap"><span class="dot"></span>Próximo paso</span><p style="font-size:22px;white-space:nowrap">Entregamos estos cuatro kits como piloto y después inscribimos los equipos en ENACOM.</p></div><div class="f">Campos y cabezas: Rumen360, 28/11/2026<br>Imágenes: Esri World Imagery</div></div>
</div></div>'''

S6 = f'''<div class="s alt">{FONDO}
<div class="in">
  {top('09','Por qué es una buena opción')}
  <div class="et" style="margin-top:58px">La consigna del track Finanzas</div>
  <h1 style="margin-top:18px;font-size:76px;line-height:1.06;max-width:1560px"><span style="color:#4ee3a2">«</span>Si tu proyecto hace que alguien del campo cobre antes, pague menos o se arriesgue menos, es para este track.<span style="color:#4ee3a2">»</span></h1>
  <div style="position:absolute;left:104px;right:104px;bottom:248px;display:grid;grid-template-columns:repeat(3,1fr);gap:24px">
    <div class="g" style="padding:32px 36px"><h3 style="font-size:44px;color:#4ee3a2">Cobra antes</h3><p style="font-size:24px;margin-top:14px;color:rgba(237,243,238,.86)">Recibe la plata contra el grano que ya cosechó y los vientres que compra, sin esperar a la venta.</p></div>
    <div class="g" style="padding:32px 36px"><h3 style="font-size:44px;color:#4ee3a2">Paga menos</h3><p style="font-size:24px;margin-top:14px;color:rgba(237,243,238,.86)">Sin abono mensual: el kit se compra una vez y cuesta menos que un novillo terminado. Y no malvende el grano para financiarse.</p></div>
    <div class="g" style="padding:32px 36px"><h3 style="font-size:44px;color:#4ee3a2">Se arriesga menos</h3><p style="font-size:24px;margin-top:14px;color:rgba(237,243,238,.86)">La sonda avisa antes de que el grano se deteriore, y la caravana, si un animal deja de moverse. El productor llega a tiempo.</p></div>
  </div>
  <div style="position:absolute;left:104px;right:104px;bottom:76px;display:grid;grid-template-columns:300px 1fr 1fr 1fr;gap:24px;align-items:start;border-top:1px solid rgba(255,255,255,.12);padding-top:22px">
    <div class="et" style="line-height:1.5">Lo que el track<br>dice que hace fuerte<br>a un proyecto</div>
    <p style="font-size:21px"><b style="color:#fff;font-weight:500">«Explica la plata en términos que un productor entiende.»</b><br>El crédito se paga con terneros o grano; el kit, en kilos de novillo.</p>
    <p style="font-size:21px"><b style="color:#fff;font-weight:500">«Muestra el flujo completo con un caso concreto.»</b><br>Con casos de hacienda y de grano.</p>
    <p style="font-size:21px"><b style="color:#fff;font-weight:500">«Deja claro quién paga, quién cobra y cuándo.»</b><br>Presta el banco o un privado. El productor devuelve con terneros o cosecha.</p>
  </div>
</div></div>'''

SPR = f'''<div class="s">{FONDO}
<div class="in">
  {top('08','Precio')}
  <h1 style="margin-top:40px;font-size:78px">El software es gratis.<br><i>El productor solo compra el kit.</i></h1>
  <div class="prc">
    <div class="g gra"><div class="hp" style="background:#0b1d16"><b style="background:url(rumen/panel.png) 50% 18%/auto 132% no-repeat"></b><span class="tg on">Software</span></div><div class="bd"><div class="num">USD 0</div><h3>Incluido con el kit</h3><p>Sin abono mensual.</p></div></div>
    <div class="g"><div class="hp"><i style="background-image:url(renders/caravana.png)"></i><b style="background:url(renders/caravana.png) 50% 46%/auto 128% no-repeat"></b><span class="tg on">Kit hacienda</span></div><div class="bd"><div class="num">USD 1.098</div><div class="kn">439 kg de novillo</div><h3>1 antena + 10 caravanas</h3><p>Caravana adicional: USD 78 · 31 kg de novillo.</p></div></div>
    <div class="g"><div class="hp"><i style="background-image:url(renders/sonda-en-silobolsa.png)"></i><b style="background:url(renders/sonda-en-silobolsa.png) 50% 52%/auto 215% no-repeat"></b><span class="tg on">Kit grano</span></div><div class="bd"><div class="num">USD 699</div><div class="kn">280 kg de novillo</div><h3>1 antena + 3 sondas</h3><p>Sonda adicional: USD 127 · 51 kg de novillo.</p></div></div>
  </div>
  <div style="position:absolute;left:104px;right:104px;bottom:60px;display:flex;align-items:center;justify-content:space-between;gap:24px"><div style="display:flex;align-items:center;gap:24px"><span class="g pill"><span class="dot"></span>El kit se compra una vez</span><p style="font-size:24px;white-space:nowrap">Se puede pagar en cuotas dentro del crédito.</p></div><div class="f" style="text-align:right">Novillo en Cañuelas: $ 4.061 por kilo vivo (Mercado Agroganadero, 27/11/2026)<br>Dólar Banco Nación, venta: $ 1.625</div></div>
</div></div>'''

SC = f'''<div class="s portada">
<div class="horizonte"></div><div class="horizonte h2"></div><div class="brillo"></div>
<div class="in">
  <div class="top"><span class="g pill"><span class="dot"></span>Aleph Hackathon Rosario · Track Finanzas</span><span>28 · 11 · 2026</span></div>
  <div style="display:flex;align-items:center;gap:22px;margin-top:96px"><img src="logos/rumen360.png" style="display:block;height:60px"><span class="et" style="font-size:17px">Rumen TAC · Trazabilidad Apta Crédito</span></div>
  <h1 style="font-size:118px;letter-spacing:-.06em;line-height:.95;margin-top:44px">El campo crece<br><span style="color:#4ee3a2">sin vender lo propio.</span></h1>
  <div class="et" style="margin-top:54px">El equipo</div><div class="sub" style="margin-top:12px;font-size:29px;color:rgba(237,243,238,.88)">Santiago Martínez Burgos · Jorge Ochipinti · Santiago Rodríguez Gramajo</div>
  <div class="g qrc"><div class="et">Escaneá y miralo</div><div class="qq"><div><img src="logos/qr-repo.svg"><b>El código</b><span>GitHub · rumen-hackaton</span></div><div><img src="logos/qr-rumen360.svg"><b>Rumen360</b><span>rumen360.com</span></div></div></div>
</div></div>'''

for i, s in enumerate([S1, SI, S2, S3, S4, SP, SH, S5, SR, SPR, S6, SC], 1):
    open(f'vercel{i}.html', 'w', encoding='utf-8').write(f'<!doctype html><html lang="es"><head><meta charset="utf-8"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&display=block" rel="stylesheet"><style>{CSS}</style></head><body>{s}</body></html>')
open('vercel_pdf.html', 'w', encoding='utf-8').write('<!doctype html><html><head><meta charset="utf-8"><title>Rumen TAC · Crédito al ritmo del campo</title><style>@page{size:338.67mm 190.5mm;margin:0}body{margin:0}img{display:block;width:338.67mm;height:190.5mm;break-after:page}img:last-child{break-after:auto}</style></head><body>' + ''.join(f'<img src="vercel{i}.jpg">' for i in range(1, 13)) + '</body></html>')
