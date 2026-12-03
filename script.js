"use strict";
const $=id=>document.getElementById(id);
const E=1e-9, S={};
const f=n=>{n=Math.abs(n)<E?0:n;return Number.isInteger(+n.toFixed(6))?String(Math.round(n)):n.toFixed(2).replace(".",",")};
const q=n=>n<0?`(${f(n)})`:f(n);

/* METODE 1: validasi NIM (keamanan: hanya 10 digit angka) */
function bacaNIM(t){const b=t.replace(/[.\s]/g,"");return /^\d{10}$/.test(b)?b.split("").map(Number):null}

/* METODE 2: NIM -> model matematis */
function bentuk(d){
  const r=d.slice(4).map(n=>n+1);
  const k=(a,b,n)=>({a,b,n,c:a*r[4]+b*r[5]});
  return {d,r,z:{a:d[0]*10+d[1],b:d[2]*10+d[3]},k1:k(r[0],r[1],"K1"),k2:k(r[2],r[3],"K2"),m1:r[4],m2:r[5]};
}

/* METODE 3: titik pojok (perpotongan garis -> uji layak -> hitung Z) */
function why(p,m){
  const o=[];
  if(p.x<-E)o.push(`x1 = ${f(p.x)} (negatif)`);
  if(p.y<-E)o.push(`x2 = ${f(p.y)} (negatif)`);
  [m.k1,m.k2].forEach(k=>{const v=k.a*p.x+k.b*p.y;if(v>k.c+E)o.push(`${k.n}: ${k.a}(${f(p.x)}) + ${k.b}(${f(p.y)}) = ${f(v)} > ${k.c}`)});
  return o;
}
function cross(l1,l2){
  const det=l1.a*l2.b-l2.a*l1.b;
  if(Math.abs(det)<E)return null;
  return {x:(l1.c*l2.b-l2.c*l1.b)/det,y:(l1.a*l2.c-l2.a*l1.c)/det,det};
}
function selesaikan(m){
  const L=[m.k1,m.k2,{a:1,b:0,c:0,n:"x1 = 0"},{a:0,b:1,c:0,n:"x2 = 0"}];
  const cand=[];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
    const p=cross(L[i],L[j]);if(!p)continue;
    p.n=[L[i].n,L[j].n];p.v=why(p,m);p.z=m.z.a*p.x+m.z.b*p.y;cand.push(p);
  }
  const feas=[];
  cand.filter(p=>!p.v.length).forEach(p=>{if(!feas.some(s=>Math.hypot(s.x-p.x,s.y-p.y)<1e-7))feas.push(p)});
  const cx=feas.reduce((s,p)=>s+p.x,0)/feas.length,cy=feas.reduce((s,p)=>s+p.y,0)/feas.length;
  feas.sort((a,b)=>Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx));
  feas.forEach((p,i)=>p.h="ABCDEFGH"[i]);
  S.cand=cand;S.feas=feas;S.best=feas.reduce((a,b)=>b.z>a.z+E?b:a);
}

/* METODE 4: tampilan per halaman (angka saja lewat innerHTML, nama lewat textContent) */
const P=(n,t)=>{const s=$("p"+n);s.innerHTML=`<h2>${t}</h2>`;return s};
const add=(s,h)=>s.insertAdjacentHTML("beforeend",h);
const nx=n=>n<6?`<button class="go" data-go="${n+1}">Lanjut ke halaman ${n+1}</button>`:"";

function p2(){
  const {d,r,z,k1,k2,m1,m2}=S.m, s=P(2,"Model matematis dari NIM");
  add(s,`<div class="card"><h3>NIM dipecah per digit</h3>
  <div class="chips">${d.map((x,i)=>`<span class="chip${i>3?" hl":""}"><small>${i+1}</small>${x}</span>`).join("")}</div>
  <ol>
  <li>Digit ke-1 dan ke-2 (${d[0]}${d[1]}) = koefisien x1 pada Z, yaitu <b>${z.a}</b>.</li>
  <li>Digit ke-3 dan ke-4 (${d[2]}${d[3]}) = koefisien x2 pada Z, yaitu <b>${z.b}</b>.</li>
  <li>Digit ke-5 dan seterusnya ditambah 1: ${d.slice(4).map(x=>`${x}+1=${x+1}`).join("; ")}.</li>
  <li>Pengali: digit ke-9 = <b>${m1}</b> untuk x1, digit ke-10 = <b>${m2}</b> untuk x2.</li>
  <li>Kendala 1: koefisien ${k1.a} dan ${k1.b}. Batas = (${k1.a}×${m1}) + (${k1.b}×${m2}) = ${k1.a*m1} + ${k1.b*m2} = <b>${k1.c}</b>.</li>
  <li>Kendala 2: koefisien ${k2.a} dan ${k2.b}. Batas = (${k2.a}×${m1}) + (${k2.b}×${m2}) = ${k2.a*m1} + ${k2.b*m2} = <b>${k2.c}</b>.</li>
  </ol></div>
  <div class="card"><h3>Model akhir</h3>
  <div class="box">Maksimumkan Z = ${z.a}x1 + ${z.b}x2</div>
  <div class="box">K1: ${k1.a}x1 + ${k1.b}x2 ≤ ${k1.c}</div>
  <div class="box">K2: ${k2.a}x1 + ${k2.b}x2 ≤ ${k2.c}</div>
  <div class="box">x1, x2 ≥ 0</div></div>${nx(2)}`);
}

function p3(){
  const {k1,k2}=S.m, s=P(3,"Cara pengerjaan");
  const dt=k1.a*k2.b-k2.a*k1.b, x=(k1.c*k2.b-k2.c*k1.b)/dt, y=(k1.a*k2.c-k2.a*k1.c)/dt;
  add(s,`<div class="card"><h3>Langkah 1. Titik potong tiap kendala dengan sumbu</h3>
  <p>Ubah tanda ≤ menjadi =, lalu isi salah satu variabel dengan 0.</p>
  ${[k1,k2].map(k=>`<p><b>${k.n}</b>: ${k.a}x1 + ${k.b}x2 = ${k.c}<br>
  x2 = 0 → x1 = ${k.c}/${k.a} = ${f(k.c/k.a)} → titik (${f(k.c/k.a)}, 0)<br>
  x1 = 0 → x2 = ${k.c}/${k.b} = ${f(k.c/k.b)} → titik (0, ${f(k.c/k.b)})</p>`).join("")}</div>
  <div class="card"><h3>Langkah 2. Perpotongan K1 dan K2</h3>
  <p>Dua persamaan diselesaikan bersama dengan eliminasi (rumus determinan):</p>
  <div class="box">det = (${k1.a}×${k2.b}) − (${k2.a}×${k1.b}) = ${k1.a*k2.b} − ${k2.a*k1.b} = ${f(dt)}</div>
  <div class="box">x1 = (${k1.c}×${k2.b} − ${k2.c}×${k1.b}) / ${q(dt)} = (${k1.c*k2.b} − ${k2.c*k1.b}) / ${q(dt)} = ${q(k1.c*k2.b-k2.c*k1.b)} / ${q(dt)} = <b>${f(x)}</b></div>
  <div class="box">x2 = (${k1.a}×${k2.c} − ${k2.a}×${k1.c}) / ${q(dt)} = (${k1.a*k2.c} − ${k2.a*k1.c}) / ${q(dt)} = ${q(k1.a*k2.c-k2.a*k1.c)} / ${q(dt)} = <b>${f(y)}</b></div>
  <p>Jadi K1 dan K2 berpotongan di (${f(x)}, ${f(y)}).</p></div>
  <div class="card"><h3>Langkah 3. Titik lain</h3>
  <p>Sumbu x1 (x2 = 0) dan sumbu x2 (x1 = 0) juga ikut membentuk batas, jadi titik (0, 0) turut dihitung. Semua perpotongan diuji di halaman Titik pojok.</p></div>${nx(3)}`);
}

function p4(){
  const s=P(4,"Grafik daerah layak"),b=S.best;
  add(s,`<canvas id="grafik" width="1000" height="640" aria-label="Grafik LP metode grafik"></canvas>
  <div class="legend"><span><i class="sw k1"></i>K1</span><span><i class="sw k2"></i>K2</span><span><i class="sw da"></i>Daerah layak</span><span><i class="sw fz"></i>Garis Z = ${f(b.z)}</span></div>
  <div class="card"><h3>Cara membaca</h3><p>Area pink adalah daerah layak, yaitu titik yang memenuhi semua kendala. Garis putus-putus adalah garis laba Z = ${f(b.z)}. Garis itu hanya menyentuh daerah layak di titik ${b.h} (${f(b.x)}, ${f(b.y)}), sehingga ${b.h} adalah titik optimal.</p></div>${nx(4)}`);
}

function p5(){
  const {z}=S.m,m=S.m,s=P(5,"Titik pojok dan nilai Z"),b=S.best;
  add(s,`<div class="card"><h3>Kenapa hanya beberapa titik yang diambil?</h3>
  <p>Nilai optimal pada LP grafik selalu ada di titik pojok daerah layak. Titik pojok adalah perpotongan dua garis batas yang juga memenuhi semua kendala.</p>
  <p>Ada 4 garis batas (K1, K2, x1 = 0, x2 = 0), jadi ada ${S.cand.length} perpotongan. Tiap titik diuji ke semua kendala. Titik yang melanggar berada di luar daerah layak, sehingga dibuang.</p></div>
  <div class="card"><h3>Uji kelayakan titik</h3><div class="scroll"><table><tr><th>Garis</th><th>Titik</th><th>Status</th><th>Alasan</th></tr>
  ${S.cand.map(p=>`<tr><td>${p.n[0]} ∩ ${p.n[1]}</td><td>(${f(p.x)}, ${f(p.y)})</td><td><span class="tag ${p.v.length?"no":"ok"}">${p.v.length?"Dibuang":"Layak"}</span></td><td>${p.v.length?p.v.join("<br>"):"Memenuhi semua kendala"}</td></tr>`).join("")}</table></div></div>
  <div class="card"><h3>Hitung Z di titik layak</h3><p>Z = ${z.a}x1 + ${z.b}x2</p><div class="scroll"><table><tr><th>Titik</th><th>Perhitungan</th><th>Z</th></tr>
  ${S.feas.map(p=>`<tr class="${p===b?"best":""}"><td>${p.h} (${f(p.x)}, ${f(p.y)})</td><td>${z.a}(${f(p.x)}) + ${z.b}(${f(p.y)}) = ${f(z.a*p.x)} + ${f(z.b*p.y)}</td><td>${f(p.z)}</td></tr>`).join("")}</table></div>
  <p>Karena tujuannya maksimum, dipilih Z terbesar: titik <b>${b.h}</b> dengan Z = <b>${f(b.z)}</b>.</p></div>${nx(5)}`);
}

function p6(){
  const m=S.m,b=S.best,s=P(6,"Rekomendasi"),{z,k1,k2}=m;
  const u1=k1.a*b.x+k1.b*b.y,u2=k2.a*b.x+k2.b*b.y;
  const sl=[
    ["Jumlah ban (x1)",`<p class="big">${f(b.x)} unit</p><p>Dari titik optimal ${b.h} (${f(b.x)}, ${f(b.y)}).</p>`],
    ["Jumlah oli (x2)",`<p class="big">${f(b.y)} unit</p><p>Dari titik optimal ${b.h} (${f(b.x)}, ${f(b.y)}).</p>`],
    ["Laba maksimum (Z)",`<p class="big">Rp ${Math.round(b.z*1000).toLocaleString("id-ID")}</p><div class="box">Z = ${z.a}(${f(b.x)}) + ${z.b}(${f(b.y)}) = ${f(b.z)} ribu rupiah</div>`],
    ["Pemakaian sumber daya",`<p>K1 terpakai ${f(u1)} dari ${k1.c} (sisa ${f(k1.c-u1)}).</p><p>K2 terpakai ${f(u2)} dari ${k2.c} (sisa ${f(k2.c-u2)}).</p><p>${k1.c-u1<E&&k2.c-u2<E?"Kedua sumber daya terpakai penuh.":"Sebagian sumber daya masih tersisa."}</p>`],
    ["Perbandingan titik lain",`<ul>${S.feas.filter(p=>p!==b).map(p=>`<li>Titik ${p.h} (${f(p.x)}, ${f(p.y)}): Z = ${f(p.z)}, lebih kecil ${f(b.z-p.z)} dari optimal.</li>`).join("")||"<li>Tidak ada titik layak lain.</li>"}</ul>`],
    ["Kesimpulan",`<p id="kes"></p>`]
  ];
  const kes=`${S.nama}, sediakan ${f(b.x)} unit ban dan ${f(b.y)} unit oli per periode agar laba maksimum sebesar Rp ${Math.round(b.z*1000).toLocaleString("id-ID")}.`;
  add(s,sl.map((t,i)=>`<div class="card"><h3>Poin ${i+1}: ${t[0]}</h3>${t[1]}</div>`).join(""));
  $("kes").textContent=kes;
}

/* METODE 5: gambar grafik (canvas) */
function gambar(){
  const m=S.m,pts=S.feas,best=S.best,cv=$("grafik"),g=cv.getContext("2d");
  const W=cv.width,H=cv.height,L=70,B=60,T=34,R=40;
  const mx=Math.max(m.k1.c/m.k1.a,m.k2.c/m.k2.a)*1.15, my=Math.max(m.k1.c/m.k1.b,m.k2.c/m.k2.b)*1.15;
  const X=x=>L+x/mx*(W-L-R), Y=y=>H-B-y/my*(H-B-T);
  const st=v=>{const e=Math.pow(10,Math.floor(Math.log10(v/8))),r=v/8/e;return(r<=1?1:r<=2?2:r<=5?5:10)*e};
  g.clearRect(0,0,W,H);g.font="bold 16px 'Trebuchet MS',sans-serif";
  g.lineWidth=1;g.strokeStyle="#f7cfe2";g.fillStyle="#3b0a2a";
  const sx=st(mx),sy=st(my);
  g.textAlign="center";
  for(let i=0;i*sx<=mx;i++){const x=i*sx;g.beginPath();g.moveTo(X(x),T);g.lineTo(X(x),H-B);g.stroke();g.fillText(f(x),X(x),H-B+24)}
  g.textAlign="right";
  for(let i=0;i*sy<=my;i++){const y=i*sy;g.beginPath();g.moveTo(L,Y(y));g.lineTo(W-R,Y(y));g.stroke();g.fillText(f(y),L-10,Y(y)+5)}
  g.textAlign="center";g.fillText("x1 (jumlah ban)",(L+W-R)/2,H-12);
  g.textAlign="left";g.fillText("x2 (jumlah oli)",L,20);
  g.fillStyle="rgba(255,46,147,.25)";g.strokeStyle="#ff2e93";g.lineWidth=2;
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(X(p.x),Y(p.y)):g.moveTo(X(p.x),Y(p.y)));g.closePath();g.fill();g.stroke();
  g.save();g.beginPath();g.rect(L,T,W-L-R,H-B-T);g.clip();
  [[m.k1,"#ff2e93"],[m.k2,"#7c3aed"]].forEach(([k,c])=>{
    g.strokeStyle=c;g.lineWidth=5;g.setLineDash([]);g.beginPath();g.moveTo(X(0),Y(k.c/k.b));g.lineTo(X(k.c/k.a),Y(0));g.stroke();
  });
  g.strokeStyle="#3b0a2a";g.lineWidth=3;g.setLineDash([12,9]);
  g.beginPath();g.moveTo(X(0),Y(best.z/m.z.b));g.lineTo(X(best.z/m.z.a),Y(0));g.stroke();
  g.restore();
  g.setLineDash([]);g.textAlign="left";
  [[m.k1,"#c4006f"],[m.k2,"#7c3aed"]].forEach(([k,c])=>{g.fillStyle=c;g.fillText(k.n,X(0)+10,Y(k.c/k.b)-10)});
  pts.forEach(p=>{
    const b=p===best,cx=X(p.x),cy=Y(p.y);
    g.lineWidth=4;g.strokeStyle="#fff";g.fillStyle="#3b0a2a";
    const t=`(${f(p.x)}, ${f(p.y)})`;g.strokeText(t,cx+18,cy-16);g.fillText(t,cx+18,cy-16);
    g.beginPath();g.arc(cx,cy,b?15:11,0,7);g.fillStyle=b?"#ffb703":"#fff";g.fill();
    g.lineWidth=3;g.strokeStyle="#3b0a2a";g.stroke();
    g.fillStyle="#3b0a2a";g.textAlign="center";g.fillText(p.h,cx,cy+5);g.textAlign="left";
  });
}

/* NAVIGASI & PROSES */
function go(n){
  document.querySelectorAll(".page").forEach(s=>s.hidden=s.id!=="p"+n);
  document.querySelectorAll("#menu button").forEach(b=>b.classList.toggle("on",+b.dataset.go===n));
  if(n===4)gambar();
  window.scrollTo(0,0);
}
function hitung(){
  const err=$("error"),nama=$("nama").value.trim().slice(0,50),d=bacaNIM($("nim").value);
  err.textContent="";
  if(!nama){err.textContent="Nama wajib diisi.";return}
  if(!d){err.textContent="NIM harus 10 digit angka, contoh 24.54.029632.";return}
  S.nama=nama;S.m=bentuk(d);selesaikan(S.m);
  p2();p3();p4();p5();p6();
  document.querySelectorAll("#menu button").forEach(b=>b.disabled=false);
  go(2);
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b&&!b.disabled)go(+b.dataset.go)});
$("hitung").addEventListener("click",hitung);