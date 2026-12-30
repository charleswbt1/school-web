/* Vista común de cursos: mismos datos y acciones para cualquier permiso configurado. */
const tableBody = document.getElementById('courses-table-body');
const addCourse = document.getElementById('btn-add-course');
const all = (...permissions) => permissions.every(can);
const any = (...permissions) => permissions.some(can);
function courseUrl(path, values) { return path + '?' + new URLSearchParams(values).toString(); }
function action(container, title, href, allowed) {
    if (!allowed) return;
    const button = document.createElement('button');
    button.type='button';button.textContent=title;
    button.addEventListener('click',()=>location.href=href);
    container.append(button);
}
function tableMessage(text) {
    const row=document.createElement('tr'), cell=document.createElement('td');
    cell.colSpan=5;cell.textContent=text;row.append(cell);
    tableBody.replaceChildren(row);
}
async function loadCourses() {
    try {
        const response = await fetch(apiUrl+'/api/courses',{credentials:'include'});
        if(!response.ok)throw new Error('Error al obtener cursos');
        const courses=await response.json();
        if(!Array.isArray(courses))throw new Error('Respuesta de cursos inválida');
        if(!courses.length){tableMessage('No hay cursos registrados');return;}
        const rows=courses.map(course=>{
            const row=document.createElement('tr');
            for(const value of [course.date_init,course.date_end,course.name,course.description]) {
                const td=document.createElement('td');td.textContent=value??'—';row.append(td);
            }
            const cell=document.createElement('td'), actions=document.createElement('div');
            actions.className='button-container';
            const id=course.id;
            action(actions,'Pagos',courseUrl('/counter/student-payments.html',{id}),all('students.control','payments.read'));
            action(actions,'Control',courseUrl('/coordinator/control-students.html',{id}),can('students.control'));
            action(actions,'Conteo',courseUrl('/coordinator/count-advisers.html',{id}),all('students.control','users.read'));
            action(actions,'Alumnos',courseUrl('/teacher/students.html',{id}),can('students.data'));
            const classParams={course_id:id,content_id:course.content_id??'',teacher_id:course.teacher_id??''};
            action(actions,'Clases y trabajos',courseUrl('/teacher/class-register.html',classParams),
                all('classes.read','contents.read') && scope() !== 'self');
            action(actions,'Editar',courseUrl('/coordinator/course-register.html',{id}),all('courses.update','squads.read','contents.read','users.read'));
            if(!actions.children.length)cell.textContent='—';else cell.append(actions);
            row.append(cell);return row;
        });
        tableBody.replaceChildren(...rows);
    } catch(error) {
        console.error('Cargar cursos:',{message:error.message,stack:error.stack});
        tableMessage('No se pudieron cargar los cursos.');
    }
}
onViewReady(()=>{
    if(addCourse){
        addCourse.hidden=!all('courses.create','squads.read','contents.read','users.read');
        addCourse.addEventListener('click',()=>location.href='/coordinator/course-register.html');
    }
    loadCourses();
});
