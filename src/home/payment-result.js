const studentId = new URLSearchParams(location.search).get('student_id');
if (location.pathname === '/home/success.html' && studentId) {
    document.getElementById('homeButton').href = '/student/course.html?id=' + encodeURIComponent(studentId);
}
