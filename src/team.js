function team(){return Object.keys(names).map(r=>btn(`<b>${names[r]}</b><span>${r}</span>${s.role===r?I('Check'):''}`,`login('${r}')`,'account','CircleUserRound')).join('')}

function directory(){
 const roles=Object.keys(names)
 return `<div class="people">${roles.map(r=>`<article><div class="avatar">${names[r].split(' ').map(n=>n[0]).join('')}</div><h2>${names[r]}</h2><small>${r}</small>${btn(r===s.role?'Current role':'Preview role',`login('${r}')`,r===s.role?'full selected':'full',r===s.role?'Check':'ArrowRight')}</article>`).join('')}</div>`+
 card('Workspace access',grid('Page|'+roles.join('|'),Object.keys(nav).map(p=>[`<div class="flex">${I(nav[p])}${p}</div>`,...roles.map(r=>access[r].includes(p)?'<span class="green" aria-label="Allowed">'+I('Check')+'</span>':'—')]))+'<small class="note">Preview accounts share one restaurant. This matrix shows page access. Order actions also depend on role and ticket stage.</small>')
}

