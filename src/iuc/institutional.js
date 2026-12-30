(() => {
    const {$,name,normalize,collator,node,cell,options,link,button,notice,empty,api}=Community;
    let users=[],roles=new Map(),teams=new Map(),page=0,busy=false,editing=null,lastFocus=null;
    const filters=['Team','Role','State','Sort','Size','Search'];
    const canEdit=u=>can('users.update')&&u.role!=='admin'&&u.id!==activeSession.user_id&&
        (scope()==='global'||(activeSession.manageable_roles||[]).includes(u.role));
    const roleName=u=>roles.get(u.role)?.name||u.role;
    function render(){
        const q=normalize($('Search').value),team=$('Team').value,role=$('Role').value,state=$('State').value;
        const filtered=users.filter(u=>(!team||u.team_id===team)&&(!role||u.role===role)&&(!state||u.state===state)&&
            (!q||normalize([name(u),u.nick_name,u.email,u.phone].join(' ')).includes(q)));
        filtered.sort((a,b)=>collator.compare(name(a),name(b))*($('Sort').value==='desc'?-1:1)||collator.compare(a.id,b.id));
        const size=Number($('Size').value),last=Math.max(0,Math.ceil(filtered.length/size)-1);page=Math.min(page,last);
        $('Rows').replaceChildren();
        for(const u of filtered.slice(page*size,(page+1)*size)){
            const row=node('tr'),person=node('div'),contact=node('div'),actions=node('div',undefined,'community-row-actions');
            person.append(node('strong',name(u)),node('small',u.nick_name||'—','community-subtext'));
            contact.append(node('span',u.email||'—'),node('small',u.phone||'—','community-subtext'));
            if(canEdit(u)){
                actions.append(button('Editar',()=>openEdit(u)),button(u.state==='active'?'Desactivar':'Activar',()=>toggle(u)));
            } else if(u.id===activeSession.user_id&&can('profile.read'))actions.append(link('Mi perfil','/iuc/profile.html'));
            if(can('users.manage_access')&&u.role!=='admin'&&u.id!==activeSession.user_id)actions.append(link('Accesos','/admin/access.html',{user_id:u.id}));
            if(!actions.children.length)actions.textContent='—';
            row.append(cell(person),cell(roleName(u)),cell(teams.get(u.team_id)||u.team_id),cell(contact),cell(statusBadge(u.state)),cell(actions));
            $('Rows').append(row);
        }
        if(!filtered.length)empty('No hay usuarios para esta selección.',6);
        $('Count').textContent=filtered.length?`${page*size+1}–${Math.min((page+1)*size,filtered.length)} de ${filtered.length} usuarios`:'0 usuarios';
        $('Previous').disabled=busy||page===0;$('Next').disabled=busy||page>=last;
    }
    async function load(){
        if(busy)return;busy=true;$('Refresh').disabled=true;notice('Consultando personal institucional…');
        try{
            const data=await api('users/directory');
            if(!Array.isArray(data.users)||!Array.isArray(data.roles)||!Array.isArray(data.teams))throw Error('Respuesta inesperada');
            users=data.users;roles=new Map(data.roles.map(r=>[r.id,r]));teams=new Map(data.teams.map(t=>[t.id,t.name]));
            $('NewUser').hidden=!can('users.create')||(scope()!=='global'&&![...roles.keys()].some(id=>(activeSession.manageable_roles||[]).includes(id)));
            options('Team',[...teams]);options('Role',[...roles].map(([id,r])=>[id,r.name]));page=0;notice('');render();
        }catch(e){users=[];render();notice(e.message,true);}
        finally{busy=false;$('Refresh').disabled=false;render();}
    }
    async function patch(u,body){
        return api('users?id='+encodeURIComponent(u.id),{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    }
    function update(u){users=users.map(x=>x.id===u.id?u:x);render();}
    async function toggle(u){
        if(busy||!canEdit(u))return;
        const state=u.state==='active'?'inactive':'active';
        if(!await showConfirm(`¿${state==='active'?'Activar':'Desactivar'} a ${name(u)}?`))return;
        busy=true;
        try{const updated=await patch(u,{state});update(updated);notice('Estado actualizado.');}
        catch(e){notice(e.message,true);}
        finally{busy=false;render();}
    }
    function openEdit(u){
        if(!canEdit(u)||busy)return;
        editing=u;lastFocus=document.activeElement;$('EditInfo').textContent=roleName(u)+' · '+(teams.get(u.team_id)||u.team_id);
        for(const input of $('EditForm').querySelectorAll('input'))input.value=u[input.name]??'';
        $('EditNotice').textContent='';$('EditModal').hidden=false;$('EditModal').style.display='flex';
        $('EditForm').querySelector('input').focus();
    }
    function closeEdit(){
        if(busy)return;editing=null;$('EditModal').hidden=true;$('EditModal').style.display='none';lastFocus?.focus();
    }
    $('EditForm').addEventListener('submit',async e=>{
        e.preventDefault();if(busy||!editing||!canEdit(editing))return;
        busy=true;const submit=$('EditForm').querySelector('[type=submit]');submit.disabled=true;
        try{const body=Object.fromEntries([...new FormData(e.currentTarget)].map(([k,v])=>[k,String(v).trim()]));
            const updated=await patch(editing,body);update(updated);busy=false;closeEdit();notice('Usuario actualizado.');
        }catch(err){$('EditNotice').textContent=err.message;}
        finally{busy=false;submit.disabled=false;render();}
    });
    $('Close').addEventListener('click',closeEdit);$('Cancel').addEventListener('click',closeEdit);
    $('EditModal').addEventListener('click',e=>{if(e.target===$('EditModal'))closeEdit();});
    $('EditModal').addEventListener('keydown',e=>{
        if(e.key==='Escape'){e.preventDefault();closeEdit();}
        if(e.key==='Tab'){
            const controls=[...$('EditModal').querySelectorAll('button:not(:disabled),input:not(:disabled)')];
            if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1).focus();}
            else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0].focus();}
        }
    });
    for(const id of filters)$(id).addEventListener(id==='Search'?'input':'change',()=>{page=0;render();});
    $('Reset').addEventListener('click',()=>{for(const id of ['Search','Role','Team','State'])$(id).value='';$('Sort').value='asc';page=0;render();});
    $('Previous').addEventListener('click',()=>{page--;render();});
    $('Next').addEventListener('click',()=>{page++;render();});
    $('Refresh').addEventListener('click',load);onViewReady(load);
})();
