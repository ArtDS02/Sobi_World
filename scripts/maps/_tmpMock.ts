import { readFileSync, existsSync } from 'node:fs';
import { openBrowser } from '../anim-review/lib/session';
const b64 = (f: string) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
const ic = (n: string) => b64(`public/assets/ui/ui_${n}.png`);
const npc = process.argv[2] && existsSync(process.argv[2]) ? b64(process.argv[2]) : ic('icon_coin');
const G: [string, [string, string][]][] = [
  ['Mua bán', [['Cửa hàng', ic('btn_shop')], ['Chợ', ic('icon_gold')], ['Đơn hàng', ic('icon_order')], ['Thương nhân', npc]]],
  ['Chăm sóc và nâng cấp', [['Nhà lai giống', ic('btn_breed')], ['Công nghệ', ic('icon_tech_workshop')]]],
  ['Hôm nay', [['Thời tiết', ic('icon_weather_sunny')], ['Sự kiện', ic('fest_flower')]]],
  ['Hành trình', [['Bộ sưu tập', ic('hud_collection')], ['Thành tích', ic('icon_star')], ['Phim kể chuyện', ic('icon_adv_skill')], ['Lịch sử', ic('item_adv_exp_small')]]],
];
const grp = ([t, items]: (typeof G)[0]) => `<section class="g" style="grid-column:span ${items.length}"><h3>${t}</h3><div class="r">${items.map(([n, i]) => `<button><img src="${i}"><b>${n}</b></button>`).join('')}</div></section>`;
const sl = (n: string, v: number) => `<div class="s"><b>${n}</b><i>🔊</i><div class="t"><div style="width:${v}%"></div><u style="left:${v}%"></u></div><em>${v}%</em></div>`;
const html = `<style>*{box-sizing:border-box;margin:0}body{width:1600px;height:900px;background:linear-gradient(#5a3a1c80,#5a3a1c80),url(${`data:image/jpeg;base64,${readFileSync('C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad/look/plaza_2560.jpg').toString('base64')}`}) center/cover;font-family:"Baloo 2","Segoe UI",sans-serif;color:#5a3a1c;display:flex;gap:44px;align-items:center;justify-content:center}
.p{position:relative;background:#fff6e2;border:4px solid #e9b765;border-radius:28px;padding:58px 24px 24px;box-shadow:0 18px 40px #5a3a1c66}.p:before{content:"";position:absolute;inset:7px;border:2px dashed #ecd3a4;border-radius:20px;pointer-events:none}
h2{position:absolute;top:-30px;left:12px;right:12px;height:68px;border-radius:20px;background:linear-gradient(#c98a52,#a96a38);border:3px solid #8a5228;color:#fff;font-size:28px;display:flex;align-items:center;justify-content:center;gap:12px}h2 img{width:42px;height:42px;background:#fff3d8;border-radius:50%;padding:5px}
.x{position:absolute;top:-38px;right:-16px;width:46px;height:46px;border-radius:50%;background:#ee6c8a;border:3px solid #fff;color:#fff;font-size:20px;font-weight:700;display:grid;place-items:center}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px 16px}.g{position:relative;border:2.5px dashed #d9a75c;border-radius:18px;padding:22px 12px 12px;background:#fffaf0}.g h3{position:absolute;top:-14px;left:18px;background:#fff6e2;padding:0 10px;font-size:17px;color:#a0632f}
.r{display:flex;gap:10px}button{flex:1;font:inherit;color:inherit;border:2px solid #f0dbb0;box-shadow:0 4px 0 #f0dbb0;border-radius:16px;background:#fff;padding:10px 4px 8px;display:flex;flex-direction:column;align-items:center;gap:4px}button img{width:62px;height:62px;object-fit:contain}button b{font-size:16px;white-space:nowrap}
.set{margin-top:18px;display:flex;justify-content:center}.set button{flex-direction:row;flex:none;padding:6px 26px;gap:10px}.set img{width:36px;height:36px}
.s{display:grid;grid-template-columns:120px 28px 1fr 52px;align-items:center;gap:10px;padding:13px 4px;font-size:17px}.s i{font-style:normal}.s em{font-style:normal;font-weight:700;text-align:right}.t{position:relative;height:14px;background:#efdcb8;border-radius:9px}.t div{height:100%;background:#ee6c8a;border-radius:9px}.t u{position:absolute;top:-8px;width:30px;height:30px;margin-left:-15px;border-radius:50%;background:#fff;border:4px solid #ee6c8a}</style>
<div class="p" style="width:690px"><h2><img src="${ic('hud_menu')}">Menu</h2><div class="x">✕</div><div class="grid">${G.map(grp).join('')}</div><div class="set"><button><img src="${ic('hud_settings')}"><b>Cài đặt</b></button></div></div>
<div class="p" style="width:520px"><h2><img src="${ic('hud_settings')}">Cài đặt</h2><div class="x">✕</div><section class="g"><h3>Âm thanh</h3>${sl('Tổng', 80)}${sl('Nhạc nền', 45)}${sl('Hiệu ứng', 70)}${sl('Môi trường', 60)}</section></div>`;
const { browser } = await openBrowser(true);
const p = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
await p.setContent(html); await p.waitForTimeout(800); await p.screenshot({ path: 'art_inbox/de-xuat-1-1/mau-menu.png' }); await browser.close();
