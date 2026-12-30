(() => {
    const $=id=>document.getElementById(id);
    let roles=[],teams=[],users=[],catalog=[],currentRole=null;
    let linkedUser=new URLSearchParams(location.search).get('user_id');
    const notice=(s,bad=false)=>{$('accessNotice').textContent=s;$('accessNotice').classList.toggle('error',bad);};
    const api=async(path,options={})=>{
        const r=await fetch(apiUrl+'/api/'+path,{credentials:'include',...options,headers:{'Content-Type':'application/json',...(options.headers||{})}});
        const data=await r.json().catch(()=>({}));
        if(!r.ok)throw new Error(data.message||'Error HTTP '+r.status);
        return data;
    };
    function check(value,label,selected,disabled=false){
        const wrapper=document.createElement('label');wrapper.className='access-check';
        const input=document.createElement('input');input.type='checkbox';input.value=value;input.checked=selected;input.disabled=disabled;
        wrapper.append(input,document.createTextNode(label));return wrapper;
    }
    const selected=id=>[...$(id).querySelectorAll('input:checked')].map(input=>input.value);
    const groupNames={profile:'Mi perfil',users:'Usuarios',teams:'Equipos',courses:'Cursos',students:'Alumnos',contents:'Contenidos',squads:'Escuelas',classes:'Clases',exams:'Exámenes',attendance:'Asistencias',qualifications:'Calificaciones',documents:'Documentos',payments:'Finanzas',files:'Archivos',chat:'Chat',metrics:'Métricas'};
    const actions={read:'Consultar',create:'Crear',update:'Actualizar',delete:'Eliminar',password:'Cambiar contraseña',reset_password:'Restablecer contraseña',import:'Importar',transfer:'Transferir',control:'Control escolar',data:'Datos',own_courses:'Mis cursos',take:'Presentar examen',manage:'Gestionar',submit_job:'Entregar trabajo',pdf:'Generar PDF',checkout:'Pagar en línea',account:'Cuenta Stripe',upload:'Subir archivos',send:'Enviar mensajes',contacts:'Contactos'};
    function renderRoles(){
        $('rolesList').replaceChildren(...roles.map(role=>{
            const b=document.createElement('button');b.type='button';b.className='access-role'+(currentRole?.id===role.id?' selected':'');
            const small=document.createElement('small');small.textContent=role.protected?'Acceso total protegido':role.state==='active'?'Activo':'Inactivo';b.append(document.createTextNode(role.name),small);
            b.addEventListener('click',()=>edit(role));return b;
        }));
    }
    function edit(role=null){
        currentRole=role;const locked=!!role?.protected;
        const select=$('roleScope');const global=select.querySelector('option[value=global]');if(locked&&!global)select.add(new Option('Global (administrador)','global'));if(!locked&&global)global.remove();
        $('roleTitle').textContent=role?role.name:'Nuevo rol';
        for(const [id,v] of Object.entries({roleId:role?.id||'',roleName:role?.name||'',roleDescription:role?.description||'',roleScope:role?.scope||'team',roleState:role?.state||'active'})){$(id).value=v;$(id).disabled=locked||id==='roleId'&&!!role;}
        $('permissionsList').replaceChildren();
        for(const group of new Set(catalog.map(p=>p.split('.')[0]))){
            const div=document.createElement('div');div.className='access-group';const title=document.createElement('h4');title.textContent=groupNames[group]||group;div.append(title);
            for(const p of catalog.filter(p=>p.startsWith(group+'.')))div.append(check(p,actions[p.split('.')[1]]||p,locked||role?.permissions?.includes(p),locked));
            $('permissionsList').append(div);
        }
        $('manageableRoles').replaceChildren(...roles.filter(r=>r.id!=='admin').map(r=>check(r.id,r.name,role?.manageable_roles?.includes(r.id),locked)));
        $('saveRole').disabled=locked;renderRoles();
    }
    function renderUser(){
        const u=users.find(u=>u.id===$('accessUser').value);
        $('accessRole').replaceChildren(...roles.filter(r=>r.id!=='admin'&&(r.state==='active'||r.id===u?.role)).map(r=>new Option(r.name,r.id)));
        $('primaryTeam').replaceChildren(...teams.map(t=>new Option(t.name,t.id)));
        $('accessRole').value=u?.role||'';$('primaryTeam').value=u?.team_id||'';
        renderTeams(u?.access_team_ids||[]);
        $('saveUserAccess').disabled=!u;
    }
    function renderTeams(extras){
        $('extraTeams').replaceChildren(...teams.filter(t=>t.id!==$('primaryTeam').value).map(t=>check(t.id,t.name,extras.includes(t.id))));
    }
    async function load(){
        notice('Consultando configuración...');
        try{
            const [r,c,t,u]=await Promise.all([api('roles'),api('roles/catalog'),api('teams'),api('users?all=true')]);
            roles=r;catalog=c.permissions;teams=t;users=u.filter(u=>u.role!=='admin');
            const prior=$('accessUser').value||linkedUser||'';
            $('accessUser').replaceChildren(new Option('Selecciona usuario',''),...users.map(u=>new Option([u.first_name,u.last_name,u.second_last_name,u.nick_name?'· '+u.nick_name:''].filter(Boolean).join(' '),u.id)));
            $('accessUser').value=prior;renderUser();if(linkedUser){tab(true);linkedUser=null;}edit(roles.find(r=>r.id===currentRole?.id)||null);notice('Configuración actualizada');
        }catch(e){notice(e.message,true);}
    }
    $('roleForm').addEventListener('submit',async e=>{
        e.preventDefault();if(currentRole?.protected)return;
        $('saveRole').disabled=true;
        try{
            const data={id:$('roleId').value,name:$('roleName').value,description:$('roleDescription').value,scope:$('roleScope').value,state:$('roleState').value,permissions:selected('permissionsList'),manageable_roles:selected('manageableRoles')};
            await api(currentRole?'roles?id='+encodeURIComponent(currentRole.id):'roles',{method:currentRole?'PATCH':'POST',body:JSON.stringify(data)});
            currentRole={id:data.id};await load();notice('Rol guardado.');
        }catch(err){notice(err.message,true);}finally{$('saveRole').disabled=!!currentRole?.protected;}
    });
    $('userAccessForm').addEventListener('submit',async e=>{
        e.preventDefault();$('saveUserAccess').disabled=true;
        try{await api('users/access?id='+encodeURIComponent($('accessUser').value),{method:'PATCH',body:JSON.stringify({role:$('accessRole').value,team_id:$('primaryTeam').value,access_team_ids:selected('extraTeams')})});await load();notice('Acceso actualizado. Los cambios se aplican en la siguiente solicitud.');}
        catch(err){notice(err.message,true);}finally{$('saveUserAccess').disabled=false;}
    });
    $('accessUser').addEventListener('change',renderUser);$('primaryTeam').addEventListener('change',()=>renderTeams(selected('extraTeams')));
    $('newRole').addEventListener('click',()=>edit(null));$('refreshAccess').addEventListener('click',load);
    function tab(users){$('rolesView').hidden=users;$('usersView').hidden=!users;$('rolesTab').setAttribute('aria-pressed',String(!users));$('usersTab').setAttribute('aria-pressed',String(users));}
    $('rolesTab').addEventListener('click',()=>tab(false));$('usersTab').addEventListener('click',()=>tab(true));
    sessionReady.then(()=>{if(!can('users.manage_access')){notice('No tienes acceso a esta sección.',true);$('rolesView').hidden=true;$('usersView').hidden=true;return;}load();});
})();
