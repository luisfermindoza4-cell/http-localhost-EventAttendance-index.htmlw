
const msg = document.getElementById("msg"); 


  
    document.getElementById("loginForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const studentId = document.getElementById("loginStudentId").value.trim();
        msg.classList.remove("ok");
        if (!studentId) {
            msg.textContent = "Please enter your Student ID.";
            return;
        }
        msg.textContent = "";
       
        console.log("Login with Student ID:", studentId);
    });

   
    const loginView = document.getElementById("loginView");
    const signupView = document.getElementById("signupView");
    const helloTitle = document.getElementById("helloTitle");
    const helloText = document.getElementById("helloText");
    const switchBtn = document.getElementById("switchBtn");

    function showView(view) {
        const signup = view === "signup";
        loginView.hidden = signup;
        signupView.hidden = !signup;

        helloTitle.innerHTML = signup ? "Welcome<br>Back!" : "Hello,<br>Friend!";
        helloText.textContent = signup
            ? "Already registered? Login to keep in touch with us."
            : "Enter your personal details and start your journey with us.";
        switchBtn.innerHTML = signup ? "&larr; Login" : "Create Account &rarr;";
        switchBtn.dataset.view = signup ? "login" : "signup";
    }

    document.querySelectorAll("[data-view]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.preventDefault();
            showView(el.dataset.view);
        });
    });

    const signupMsg = document.getElementById("signupMsg");
    document.getElementById("eventName").textContent = student.event || "-";
    document.getElementById("signupForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const studentId = document.getElementById("suStudentId").value.trim();
        const name = document.getElementById("suName").value.trim();
        const eventName = document.getElementById("suEvent").value;

        signupMsg.classList.remove("ok");
        if (!studentId || !name) {
            signupMsg.textContent = "Please enter your Student ID and name.";
            return;
        }
        if (!eventName) {
            signupMsg.textContent = "Please select an event.";
            return;
        }

        
        console.log("Sign up:", { studentId, name, eventName });

        signupMsg.textContent = "";
        e.target.reset();

        showView("login");
        document.getElementById("loginStudentId").value = studentId;
        msg.classList.add("ok");
        msg.textContent = "Registered for " + eventName + "! Press Login to continue.";
    });