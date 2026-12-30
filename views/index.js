const fs = require('node:fs');
const path = require('node:path');
const views = Object.assign(Object.create(null), require('./access'), require('./academic'), require('./students'), require('./users'), require('./community'));
const aliases = {
    '/coordinator/courses.html': '/counter/courses.html',
    '/teacher/courses.html': '/counter/courses.html'
};
const menu = [
    '/director/dashboard.html', '/counter/courses.html', '/student/courses.html',
    '/iuc/students.html', '/coordinator/contents.html', '/coordinator/squads.html',
    '/iuc/users.html', '/teacher/exams.html',
    '/teacher/attendence.html', '/adviser/register.html', '/iuc/chat.html',
    '/admin/access.html', '/iuc/profile.html'
].map(href => {
    const v = views[href];
    return {href, label: v.title, all:v.all, any:v.any, group:v.nav, excludeScopes:v.excludeScopes};
});
const template = fs.readFileSync(path.join(__dirname,'portal.html'),'utf8');
const payment = fs.readFileSync(path.join(__dirname,'payment.html'),'utf8');
const receipt = require('./receipt');
const escape = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderPortal(route) {
    const canonical = aliases[route] || route;
    const home = canonical === '/app';
    const v = home ? {title:'Portal',all:[],any:[],styles:[],scripts:[],markup:'',search:false} : views[canonical];
    if (!v) return null;
    const config = JSON.stringify({home, canonical, all:v.all, any:v.any, byId:v.byId, excludeScopes:v.excludeScopes, scripts:v.scripts, search:v.search, menu}).replace(/</g,'\\u003c');
    const slots = {TITLE:escape(v.title),STYLES:v.styles.map(href=>'<link rel="stylesheet" href="'+escape(href)+'">').join('\n'),VIEW:v.markup,CONFIG:config};
    return template.replace(/\{\{(TITLE|STYLES|VIEW|CONFIG)\}\}/g, (_,key)=>slots[key]);
}
function renderPayment(success) {
    const slots = success
        ? {STATE:'success',ICON:'✓',TITLE:'Operación enviada',MESSAGE:'Si corresponde a un pago, consulta su registro en tu curso. La confirmación depende del procesamiento de la operación.'}
        : {STATE:'incomplete',ICON:'!',TITLE:'Operación incompleta',MESSAGE:'No se completó la operación. Puedes volver al inicio e intentarlo nuevamente.'};
    return payment.replace(/\{\{(STATE|ICON|TITLE|MESSAGE)\}\}/g,(_,key)=>slots[key]);
}
module.exports = {views, aliases, menu, renderPortal, renderPayment, receipt};
