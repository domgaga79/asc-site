'use strict';
(()=>{
let all = null;
const catalogEndpoint = '/sistema/catalogo';
const demoPhotos = new Map([
    ['DEMO-ASC-01', '/assets/asc-demo-apartamento.webp'],
    ['DEMO-ASC-02', '/assets/asc-demo-casa.webp'],
]);

function toProperty(row) {
    const purposes = {venda: 'Venda', locacao: 'Locação'};
    if (!row || typeof row.title !== 'string' || !row.title.trim()
        || typeof row.reference !== 'string' || !row.reference.trim()
        || !Object.hasOwn(purposes, row.purpose)) return null;

    const rawPrice = row.price;
    const price = typeof rawPrice === 'number' || (typeof rawPrice === 'string' && rawPrice.trim())
        ? Number(rawPrice) : NaN;
    return {
        codigo: row.reference,
        titulo: row.title,
        cidade: typeof row.city === 'string' ? row.city : '',
        bairro: typeof row.district === 'string' ? row.district : '',
        finalidade: purposes[row.purpose],
        preco: Number.isFinite(price) && price > 0 ? price : null,
        fotos: demoPhotos.has(row.reference) ? [demoPhotos.get(row.reference)] : [],
        demonstracao: demoPhotos.has(row.reference),
        descricao: demoPhotos.has(row.reference)
            ? 'Imóvel, valor e foto fictícios, apresentados apenas para demonstrar a vitrine da ASC.'
            : '',
    };
}

async function loadProperties() {
    count.textContent = 'Carregando imóveis…';
    empty.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
        const records = new Map();
        for (let page = 1; ; page += 1) {
            const response = await fetch(catalogEndpoint + '?page=' + page, {
                cache: 'no-store',
                headers: {Accept: 'application/json'},
                signal: controller.signal,
            });
            if (!response.ok) throw new Error('Catálogo indisponível');
            const result = await response.json();
            if (!Array.isArray(result.data) || result.current_page !== page
                || !Number.isInteger(result.last_page) || result.last_page < 1) {
                throw new Error('Resposta inesperada do catálogo');
            }
            for (const row of result.data) {
                const property = toProperty(row);
                if (property) records.set(property.codigo, property);
            }
            if (page >= result.last_page) break;
        }
        all = [...records.values()];
        render();
    } catch {
        count.textContent = 'Catálogo temporariamente indisponível';
        empty.querySelector('h3').textContent = 'Não foi possível carregar os imóveis.';
        empty.querySelector('p').textContent = 'Tente novamente ou fale com a ASC para consultar as opções disponíveis.';
        empty.hidden = false;
    } finally {
        clearTimeout(timeout);
    }
}

const grid=document.querySelector('#property-grid'),empty=document.querySelector('#property-empty'),count=document.querySelector('#property-count'),dialog=document.querySelector('#property-dialog');
const purpose=document.querySelector('#filter-purpose'),zone=document.querySelector('#filter-zone'),search=document.querySelector('#filter-search');
const text=(tag,value,className='')=>{const el=document.createElement(tag);el.textContent=value;el.className=className;return el};
const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const price=p=>typeof p.preco==='number'&&Number.isFinite(p.preco)?p.preco.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+(p.finalidade==='Locação'?' / mês':''):'Valor sob consulta';
const photoUrl=value=>{try{if(typeof value!=='string'||!value.trim())return null;const url=new URL(value,location.href);return ['http:','https:'].includes(url.protocol)?url.href:null}catch{return null}};
const category = p => [p.finalidade, p.demonstracao ? 'Imagem ilustrativa' : p.zona].filter(Boolean).join(' · ');
let active=null,index=0,lastTrigger=null;
function updatePhoto(){const imgs=(Array.isArray(active.fotos)?active.fotos:[]).map(photoUrl).filter(Boolean);const image=document.querySelector('#detail-photo');image.hidden=!imgs.length;if(imgs.length){image.src=imgs[index];image.alt=active.titulo+' — foto '+(index+1)}else image.removeAttribute('src');document.querySelector('#photo-counter').textContent=imgs.length?`${index+1} / ${imgs.length}`:'Fotos não publicadas';document.querySelector('#previous-photo').disabled=imgs.length<2;document.querySelector('#next-photo').disabled=imgs.length<2}
function move(step){const n=(active.fotos||[]).map(photoUrl).filter(Boolean).length;if(n){index=(index+step+n)%n;updatePhoto()}}
function openProperty(p,button){active=p;index=0;lastTrigger=button;document.querySelector('#detail-title').textContent=p.titulo;document.querySelector('#detail-code').textContent=[p.codigo, category(p)].filter(Boolean).join(' · ');document.querySelector('#detail-location').textContent=[p.bairro,p.cidade,p.uf].filter(Boolean).join(' · ');document.querySelector('#detail-price').textContent=price(p);document.querySelector('#detail-description').textContent=p.descricao||'';const specs=document.querySelector('#detail-specs');specs.replaceChildren();[['Área',p.area?`${p.area} ${p.unidade||'m²'}`:null],['Quartos',p.quartos],['Banheiros',p.banheiros],['Vagas',p.vagas],['Documentação',p.documentacao]].forEach(([k,v])=>{if(v!==null&&v!==undefined&&v!=='')specs.append(text('dt',k),text('dd',String(v)))});const whatsapp=document.querySelector('#detail-whatsapp');whatsapp.style.display=p.demonstracao?'none':'';whatsapp.href='https://wa.me/5571993010101?text='+encodeURIComponent(`Olá, ASC! Tenho interesse no imóvel ${p.codigo||''}: ${p.titulo}. Podemos conversar?`);updatePhoto();dialog.showModal()}
function render(){if (!all) return;const q=normalize(search.value);const list=all.filter(p=>(!purpose.value||p.finalidade===purpose.value)&&(!zone.value||p.zona===zone.value)&&normalize([p.codigo,p.titulo,p.bairro,p.cidade,p.uf].join(' ')).includes(q));grid.replaceChildren();count.textContent=all.length?`${list.length} imóvel(is) encontrado(s)`:'Catálogo em atualização';empty.hidden=list.length>0;if(all.length){empty.querySelector('h3').textContent='Nenhum imóvel encontrado com estes filtros.';empty.querySelector('p').textContent='Altere os filtros ou fale com a ASC para buscar outras opções.'}list.forEach(p=>{const card=document.createElement('article');card.className='property-card';const cover=document.createElement('div');cover.className='property-cover';const src=photoUrl(Array.isArray(p.fotos)?p.fotos[0]:null);if(src){const image=document.createElement('img');image.src=src;image.alt=p.demonstracao?'Foto ilustrativa — '+p.titulo:p.titulo;image.loading='lazy';image.addEventListener('error',()=>cover.replaceChildren(text('span','Foto indisponível')),{once:true});cover.append(image)}else cover.append(text('span','Fotos não publicadas'));const content=document.createElement('div');content.className='property-content';content.append(text('span',category(p),'property-badge'),text('h3',p.titulo),text('p',[p.bairro,p.cidade,p.uf].filter(Boolean).join(' · ')),text('p',price(p),'property-price'),text('p',[p.area?`${p.area} ${p.unidade||'m²'}`:null,p.quartos?`${p.quartos} quartos`:null,p.codigo].filter(Boolean).join(' · ')));const button=text('button','Ver detalhes');button.type='button';button.addEventListener('click',()=>openProperty(p,button));content.append(button);card.append(cover,content);grid.append(card)})}
[purpose,zone].forEach(e=>e.addEventListener('change',render));search.addEventListener('input',render);document.querySelector('#previous-photo').addEventListener('click',()=>move(-1));document.querySelector('#next-photo').addEventListener('click',()=>move(1));document.querySelector('#close-property').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>lastTrigger?.focus());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});zone.value = '';
zone.closest('label').style.display = 'none';
zone.disabled = true;
loadProperties();
})();
