/* Ayudas compartidas de los dos directorios. */
const Community = (() => {
    const $=id=>document.getElementById('community'+id);
    const name=u=>[u.first_name,u.last_name,u.second_last_name].filter(Boolean).join(' ').trim()||'Sin nombre';
    const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    const collator=new Intl.Collator('es',{sensitivity:'base',numeric:true});
    const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
    const cell=value=>{const td=node('td');if(value instanceof Node)td.append(value);else td.textContent=value??'—';return td;};
    function options(id, entries, label='Todos') {
        const select=$(id),prior=select.value,unique=new Map(entries);
        select.replaceChildren(new Option(label,''),...[...unique].sort((a,b)=>collator.compare(a[1],b[1])).map(([v,l])=>new Option(l,v)));
        if(unique.has(prior))select.value=prior;
    }
    function link(label,path,params={}) {
        const a=node('a',label,'community-row-link');a.href=path+(Object.keys(params).length?'?'+new URLSearchParams(params):'');return a;
    }
    function button(label,fn){const b=node('button',label);b.type='button';b.addEventListener('click',fn);return b;}
    function notice(text,bad=false){$('Notice').textContent=text;$('Notice').classList.toggle('error',bad);}
    function empty(text,count){const row=node('tr'),td=node('td',text,'portal-table-empty');td.colSpan=count;row.append(td);$('Rows').replaceChildren(row);}
    async function api(path,options={}) {
        const response=await fetch(apiUrl+'/api/'+path,{credentials:'include',cache:'no-store',...options});
        if(response.status===401){sessionStorage.clear();location.replace('/home/index.html');}
        const data=await response.json().catch(()=>({}));
        if(!response.ok)throw Object.assign(new Error(data.message||'Error HTTP '+response.status),{status:response.status});
        return data;
    }
    return {$,name,normalize,collator,node,cell,options,link,button,notice,empty,api};
})();
