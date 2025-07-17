// script.js

async function postData(url = "", data = {}) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    return response.json();
}



document.addEventListener("DOMContentLoaded", () => {
    const sendButton = document.querySelector("#sendButton");
    const questionInput = document.getElementById("questionInput");
    const question1 = document.getElementById('question1');
    const question2 = document.getElementById("question2");
    const solution = document.getElementById("solution");
    const download = document.getElementById("download");

    if (sendButton) {
        sendButton.addEventListener("click", async () => {
            const questionText = questionInput.value.trim();

            if (!questionText) return;

            // Clear input and show result area
            questionInput.value = "";
            document.querySelector(".right2").style.display = "block";
            document.querySelector(".right1").style.display = "none";

            question1.innerText = questionText;
            question2.innerText = questionText;
            // solution.innerHTML = "Loading...";


            // Call backend API
            try {
                const result = await postData("/api", { question: questionText });

                // Destructure from result.answer
                const { data, document: docPath } = result.answer;

                solution.innerHTML = data;
const answer = result.answer;
                // WRITE CODE HERE FOR DOCUMENT DOWNLIOAD BTN IN IF CONDTION
if (Array.isArray(answer)) {
    solution.innerHTML = answer.map(item => `<p>${item}</p>`).join("");
} else if (typeof answer === "object") {
    // If answer is an object with data/document
    if (answer.data) {
        if (Array.isArray(answer.data)) {
            solution.innerHTML = answer.data.map(item => `<p>${item}</p>`).join("");
        } else if (typeof answer.data === "string") {
            solution.innerHTML = `<p>${answer.data}</p>`;
        } else {
            solution.innerHTML = "Unsupported data type inside object.";
        }

    } else {
        solution.innerHTML = "Unexpected object structure.";
    }
} else if (typeof answer === "string") {
    solution.innerHTML = `<p>${answer}</p>`;
} else {
    solution.innerHTML = "Unexpected data format.";
}


                
               // Optional: if you want to set up a download link
                 download.href = document;
                 download.download = "document.pdf";
                 //download.click();
                  if (download && docPath && typeof docPath === "string" && docPath.trim() !== "") {
    download.style.display = "inline-block";
    download.href = docPath;
    download.download = "document.pdf";

    // Add click event to hide button after clicking it
    download.addEventListener("click", () => {
        download.style.display = "none";
    }, { once: true }); // once: true ensures it runs only once
} else if (download) {
    download.style.display = "none";
}
                console.log("Data:", data);



                console.log("Document:", document);


            } catch (error) {
                console.error(error);
                solution.innerHTML = "Error: " + error.message;
            }
        });
        
    }
});

