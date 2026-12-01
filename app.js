
const scenes = [
 ['호미곶의 일출','#f8ac80','#245a73','#fff1bb','M329 205v-47q0-13 10-13 8 0 9 11v-40q0-10 9-10t9 10v-19q0-10 9-10t9 10v21q1-10 9-10t9 10v18q2-8 9-8t7 11v26q0 28-16 40z'],
 ['영일대의 저녁','#adbded','#323e79','#ffeecc','M252 202v-60h29l49-38 49 38h28v10h-20v50h-12v-50h-88v50z'],
 ['구룡포의 오후','#edc099','#487976','#fff3bd','M215 203v-40l35-29 35 29v-23l38-30 38 30v22l31-24 35 28v37z']
];
function illustration([name,sky,sea,sun,shape]) {
 return `<svg viewBox="0 0 480 285" role="img" aria-label="${name}" xmlns="http://www.w3.org/2000/svg"><rect width="480" height="285" fill="${sky}"/><circle cx="125" cy="105" r="48" fill="${sun}"/><path d="M0 158 Q95 141 194 164 T480 153 V285H0Z" fill="${sea}"/><path d="${shape}" fill="#173840"/><path d="M0 224 Q66 204 152 220 T340 222 T480 216 M26 252 Q105 233 204 250 T450 244 M75 178h96 M92 193h65" fill="none" stroke="${sun}" stroke-width="3" opacity=".65"/></svg>`;
}
document.querySelector('#hero-art').innerHTML=illustration(scenes[0]);

const photos = [
  ["호미곶 상생의 손", "https://upload.wikimedia.org/wikipedia/commons/8/8a/Homigot_20240113_001.jpg", "Mobius6", "4.0", "https://commons.wikimedia.org/wiki/File:Homigot_20240113_001.jpg"],
  ["영일대 해상누각", "https://upload.wikimedia.org/wikipedia/commons/0/04/Yeongildae_Pavilion_on_September_19th%2C_2016.jpg", "Choi2451", "3.0", "https://commons.wikimedia.org/wiki/File:Yeongildae_Pavilion_on_September_19th%2C_2016.jpg"],
  ["구룡포 일본인 가옥거리", "https://upload.wikimedia.org/wikipedia/commons/4/41/Guryongpo_Japanese_House_Street_20240113_001.jpg", "Mobius6", "4.0", "https://commons.wikimedia.org/wiki/File:Guryongpo_Japanese_House_Street_20240113_001.jpg"]
];
function photo([name,src]) { return `<img class="scene-photo" src="${src}" alt="${name}">`; }
const list=document.querySelector('#art-list');
photos.forEach((scene,i)=> {
  const button=document.createElement('button');
  button.type='button';
  button.className='art';
  button.dataset.scene=i;
  button.innerHTML=photo(scene)+`<span>${scene[0]} ↗</span>`;
  list.append(button);
});
const popup=document.querySelector('dialog');
// 이벤트 위임: 버튼마다 등록하지 않고 목록에서 클릭을 한 번만 받는다.
list.addEventListener('click',event=> {
  const button=event.target.closest('button[data-scene]');
  if (!button) return;
  const scene=photos[Number(button.dataset.scene)];
  document.querySelector('#art-title').textContent=scene[0];
  document.querySelector('#art-full').innerHTML=photo(scene)+`<p class="credit">사진: <a href="${scene[4]}">${scene[2]} · Wikimedia Commons</a> / <a href="https://creativecommons.org/licenses/by${scene[3]==='3.0'?'-sa':''}/${scene[3]}/">CC BY${scene[3]==='3.0'?'-SA':''} ${scene[3]}</a></p>`;
  popup.showModal();
});
const audio=document.querySelector('#waves');
// 짧은 저역 잡음의 크기를 주기적으로 조절하고 WAV로 만든다.
function waveSound() {
  const rate=16000,count=8*rate;
  const buffer=new ArrayBuffer(44+count*2),v=new DataView(buffer);
  const tag=(offset,text)=>[...text].forEach((letter,i)=>v.setUint8(offset+i,letter.charCodeAt(0)));
  tag(0,'RIFF');
  v.setUint32(4,36+count*2,true);
  tag(8,'WAVE');
  tag(12,'fmt ');
  v.setUint32(16,16,true);
  v.setUint16(20,1,true);
  v.setUint16(22,1,true);
  v.setUint32(24,rate,true);
  v.setUint32(28,rate*2,true);
  v.setUint16(32,2,true);
  v.setUint16(34,16,true);
  tag(36,'data');
  v.setUint32(40,count*2,true);
  let noise = 0;
  for (let i = 0; i < count; i++) {
    const t=i/rate;
    noise = .87*noise+.13*(Math.random()*2-1);
  const swell=.12+.88*(.5-.5*Math.cos(2*Math.PI*t/4))**2;
  const fade=Math.min(1,t*2,(8-t)*2);
  v.setInt16(44+i*2,noise*swell*fade*31000,true);
  }
  return URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}));
}
const pages=[...document.querySelectorAll('main > section')];
// 주소의 #값을 읽어 화면을 선택한다. 뒤로 가기도 같은 방식으로 처리한다.
function navigate(moveFocus = false) {
  const id = location.hash.slice(1);
  const page = pages.find(section => section.id === id) || pages[0];

  if (page.id !== 'sound') {
    audio.pause();
  } else if (!audio.getAttribute('src')) {
    audio.src = waveSound();
  }

  if (popup.open) popup.close();
  pages.forEach(section => { section.hidden = section !== page; });
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#' + page.id) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  if (moveFocus) {
    window.scrollTo(0, 0);
    page.querySelector('h2').focus({ preventScroll: true });
  }
}

window.addEventListener('hashchange', () => navigate(true));
window.addEventListener('pagehide', () => audio.pause());
navigate();
