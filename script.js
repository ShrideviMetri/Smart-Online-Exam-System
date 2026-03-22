
let exams = JSON.parse(localStorage.getItem("exams")) || {}
let currentQuestions = [] // temporary for teacher to add questions before creating exam

function login(){
    let role = document.getElementById("role").value;
    let username = document.getElementById("username").value;

    if (role == "teacher") {
        window.location = "teacher.html";
    } else {
        // Store student email for later use
        localStorage.setItem("studentEmail", username);
        window.location = "student.html";
    }
}



function generateQuestionFields() {
    let num = document.getElementById("numQuestions").value;
    if (num < 1 || num > 50) {
        alert("Please enter a number between 1 and 50");
        return;
    }
    let fieldsDiv = document.getElementById("questionFields");
    fieldsDiv.innerHTML = "";
    for (let i = 1; i <= num; i++) {
        fieldsDiv.innerHTML += `
            <div class="question-block">
                <h3>Question ${i}</h3>
                <input id="question${i}" placeholder="Enter question ${i}">
                <div class="option-row"><label>Option A:</label><input id="o1${i}" placeholder="Enter option A"></div>
                <div class="option-row"><label>Option B:</label><input id="o2${i}" placeholder="Enter option B"></div>
                <div class="option-row"><label>Option C:</label><input id="o3${i}" placeholder="Enter option C"></div>
                <div class="option-row"><label>Option D:</label><input id="o4${i}" placeholder="Enter option D"></div>
                <div class="option-row"><label style="color: #d32f2f;">Correct Answer:</label><input id="answer${i}" placeholder="A" style="text-transform: uppercase; width: 70px;" maxlength="1"></div>
            </div>
        `;
    }
}

function addQuestions() {
    let num = document.getElementById("numQuestions").value;
    if (!num || num < 1 || num > 50) {
        alert("Please generate question fields first");
        return;
    }
    currentQuestions = [];
    for (let i = 1; i <= num; i++) {
        let q = document.getElementById(`question${i}`).value;
        let o1 = document.getElementById(`o1${i}`).value;
        let o2 = document.getElementById(`o2${i}`).value;
        let o3 = document.getElementById(`o3${i}`).value;
        let o4 = document.getElementById(`o4${i}`).value;
        let ans = document.getElementById(`answer${i}`).value.toUpperCase();

        if (!q || !o1 || !o2 || !o3 || !o4 || !ans) {
            alert(`Please fill all fields for Question ${i}`);
            return;
        }

        if (!['A', 'B', 'C', 'D'].includes(ans)) {
            alert(`Correct answer for Question ${i} must be A, B, C, or D`);
            return;
        }

        currentQuestions.push({
            question: q,
            options: [o1, o2, o3, o4],
            answer: ans
        });
    }

    alert(`${num} Questions Added. Now set duration and create exam.`);
    // Clear the fields
    document.getElementById("questionFields").innerHTML = "";
    document.getElementById("numQuestions").value = "";
}



function createExam(){
    if (currentQuestions.length === 0) {
        alert("Please add questions first");
        return;
    }
    let duration = document.getElementById("duration").value;
    if (!duration || duration < 1) {
        alert("Please set exam duration");
        return;
    }

    let code = Math.floor(Math.random() * 100000);
    while (exams[code]) {
        code = Math.floor(Math.random() * 100000);
    }

    exams[code] = {
        questions: currentQuestions,
        duration: parseInt(duration),
        results: []
    };

    localStorage.setItem("exams", JSON.stringify(exams));
    currentQuestions = [];

    document.getElementById("examLink").innerHTML = "Exam Code: " + code;
    loadPreviousExams();
}

function loadPreviousExams() {
    let div = document.getElementById("previousExams");
    if (!div) return;
    div.innerHTML = "";
    for (let code in exams) {
        let exam = exams[code];
        div.innerHTML += `
            <div class="exam-summary">
                <h4>Exam Code: ${code}</h4>
                <p>Questions: ${exam.questions.length}, Duration: ${exam.duration} min</p>
                <p>Submissions: ${exam.results.length}</p>
                <button onclick="viewExamResults('${code}')" class="exam-action-btn view-btn">View Results</button>
                <button onclick="clearExam('${code}')" class="exam-action-btn clear-btn">Clear Exam</button>
            </div>
        `;
    }
}

function clearExam(code) {
    if (confirm(`Are you sure you want to delete exam ${code} and all its results? This action cannot be undone.`)) {
        delete exams[code];
        localStorage.setItem("exams", JSON.stringify(exams));
        loadPreviousExams();
        alert(`Exam ${code} has been deleted.`);
    }
}

function viewExamResults(code) {
    localStorage.setItem("viewExamCode", code);
    window.location = "result.html";
}

// Load previous exams when on the previous exams page
if (document.getElementById("previousExams")) {
    loadPreviousExams();
}

function enterExam(){
    let name = document.getElementById("studentName").value;
    let code = document.getElementById("examCode").value;
    let email = localStorage.getItem("studentEmail");

    if (!name || !code) {
        alert("Please enter both name and exam code");
        return;
    }

    if (!exams[code]) {
        alert("Invalid Exam Code");
        return;
    }

    localStorage.setItem("currentExamCode", code);
    localStorage.setItem("studentName", name);
    localStorage.setItem("startTime", Date.now());

    window.location = "exam.html";
}



if(document.getElementById("questions")){

let code = localStorage.getItem("currentExamCode");
let exam = exams[code];
let data = exam.questions;

let qdiv=document.getElementById("questions")

data.forEach((q,i)=>{

qdiv.innerHTML+=`

<p><strong>Question ${i+1}:</strong> ${q.question}</p>

<div class="exam-option"><span class="option-text">A) ${q.options[0]}</span><input type="radio" name="q${i}" value="${q.options[0]}"></div>
<div class="exam-option"><span class="option-text">B) ${q.options[1]}</span><input type="radio" name="q${i}" value="${q.options[1]}"></div>
<div class="exam-option"><span class="option-text">C) ${q.options[2]}</span><input type="radio" name="q${i}" value="${q.options[2]}"></div>
<div class="exam-option"><span class="option-text">D) ${q.options[3]}</span><input type="radio" name="q${i}" value="${q.options[3]}"></div>

`

})

startTimer()

}



function startTimer(){

let code = localStorage.getItem("currentExamCode");
let exam = exams[code];
let duration = exam.duration * 60;
let start = localStorage.getItem("startTime");

let timer = document.getElementById("timer");

let interval = setInterval(() => {

let now = Date.now();

let diff = Math.floor((now - start) / 1000);

let remain = duration - diff;

let min = Math.floor(remain / 60);
let sec = remain % 60;

timer.innerHTML = "Time Left: " + min + ":" + sec.toString().padStart(2, '0');

if (remain <= 0) {
    clearInterval(interval);
    submitExam();
}

}, 1000);

}



function submitExam(){

let code = localStorage.getItem("currentExamCode");
let name = localStorage.getItem("studentName");
let email = localStorage.getItem("studentEmail");
let exam = exams[code];
let data = exam.questions;

let score = 0;
let answers = [];

data.forEach((q,i) => {
    let ans = document.querySelector(`input[name="q${i}"]:checked`);
    let val = ans ? ans.value : "Not Answered";
    let selectedLetter = "Not Answered";

    if (val !== "Not Answered") {
        // Map the selected option back to A, B, C, D
        if (val === q.options[0]) selectedLetter = "A";
        else if (val === q.options[1]) selectedLetter = "B";
        else if (val === q.options[2]) selectedLetter = "C";
        else if (val === q.options[3]) selectedLetter = "D";
    }

    answers.push(selectedLetter);
    if(selectedLetter === q.answer) score++;
});

exam.results.push({
    name: name,
    email: email,
    score: score,
    answers: answers
});

localStorage.setItem("exams", JSON.stringify(exams));

// Show result to student
document.body.innerHTML = `
    <button onclick="window.location='index.html'">⌂</button>
    <h2>Exam Completed</h2>
    <p>Your Score: ${score} out of ${data.length}</p>
    <p>Name: ${name}</p>
    <p>Email: ${email}</p>
    <button onclick="window.location='student.html'">Back to Student Dashboard</button>
`;

}

if(document.getElementById("resultList")){

let specificExamCode = localStorage.getItem("viewExamCode");
let div = document.getElementById("resultList");

if (specificExamCode && exams[specificExamCode]) {
    // Show results for specific exam
    let exam = exams[specificExamCode];
    div.innerHTML = `<h3>Results for Exam Code: ${specificExamCode}</h3>`;
    div.innerHTML += `<p>Exam Details: ${exam.questions.length} questions, ${exam.duration} minutes</p>`;

    if (exam.results.length > 0) {
        exam.results.forEach((r, i) => {
            div.innerHTML += `
                <div class="result-item">
                    <p><strong>Exam Code:</strong> ${specificExamCode}</p>
                    <p><strong>Name:</strong> ${r.name}</p>
                    <p><strong>Email:</strong> ${r.email}</p>
                    <p><strong>Score:</strong> ${r.score} out of ${exam.questions.length}</p>
                    <p><strong>Answers:</strong> ${r.answers.join(", ")}</p>
                </div>
            `;
        });
    } else {
        div.innerHTML += `<p>No students have taken this exam yet.</p>`;
    }

    // Clear the specific exam code
    localStorage.removeItem("viewExamCode");
} else {
    // Show all results
    div.innerHTML = `<h3>All Student Results</h3>`;

    for (let code in exams) {
        let exam = exams[code];
        if (exam.results.length > 0) {
            div.innerHTML += `<h4>Exam Code: ${code} (${exam.questions.length} questions, ${exam.duration} min)</h4>`;
            exam.results.forEach((r, i) => {
                div.innerHTML += `
                    <div class="result-item">
                        <p><strong>Exam Code:</strong> ${code}</p>
                        <p><strong>Name:</strong> ${r.name}</p>
                        <p><strong>Email:</strong> ${r.email}</p>
                        <p><strong>Score:</strong> ${r.score} out of ${exam.questions.length}</p>
                        <p><strong>Answers:</strong> ${r.answers.join(", ")}</p>
                    </div>
                    <hr>
                `;
            });
        }
    }
}

}