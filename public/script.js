async function analyzeData() {

    const start = Date.now();

    const text = document.getElementById("userInput").value.trim();

    if (text === "") {
        alert("Please paste some data.");
        return;
    }

    document.getElementById("loading").style.display = "block";
    document.getElementById("result").innerHTML = "";

    try {

        const response = await fetch("/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text
            })
        });

        const data = await response.json();

        document.getElementById("loading").style.display = "none";

        document.getElementById("result").innerText = data.result;

        let score = 30;

        const resultText = data.result.toLowerCase();

        if (resultText.includes("critical")) {
            score = 95;
        }
        else if (resultText.includes("high")) {
            score = 85;
        }
        else if (resultText.includes("medium")) {
            score = 60;
        }
        else if (resultText.includes("low")) {
            score = 30;
        }

        document.getElementById("scoreCard").style.display = "block";
        document.getElementById("progressBar").style.width = score + "%";
        document.getElementById("scoreText").innerText =
            "Threat Score : " + score + "/100";

        let risk = "Low";
        let color = "green";

        if (score >= 90) {
            risk = "Critical";
            color = "red";
        }
        else if (score >= 70) {
            risk = "High";
            color = "orange";
        }
        else if (score >= 50) {
            risk = "Medium";
            color = "gold";
        }

        document.getElementById("riskLevel").innerHTML =
            `<h2 style="color:${color}">${risk} Risk</h2>`;

        // Save History
        let history = JSON.parse(localStorage.getItem("history")) || [];

        history.unshift({
            date: new Date().toLocaleString(),
            risk: risk,
            score: score
        });

        localStorage.setItem("history", JSON.stringify(history));

        document.getElementById("analysisCount").innerText =
            "Total Analyses : " + history.length;

        const end = Date.now();

        document.getElementById("timeTaken").innerText =
            "Analysis Time : " + ((end - start) / 1000).toFixed(2) + " sec";

    }
    catch (err) {

        document.getElementById("loading").style.display = "none";

        document.getElementById("result").innerHTML =
            "<span style='color:red;'>Error: " + err.message + "</span>";
    }

}

function downloadReport() {

    const element = document.getElementById("result");

    html2pdf()
        .from(element)
        .save("Security_Report.pdf");

}

function copyReport() {

    const report = document.getElementById("result").innerText;

    navigator.clipboard.writeText(report);

    alert("Report copied successfully!");

}

function clearData() {

    document.getElementById("userInput").value = "";
    document.getElementById("result").innerHTML = "";
    document.getElementById("riskLevel").innerHTML = "";
    document.getElementById("charCount").innerText = "Characters : 0";
    document.getElementById("timeTaken").innerText = "";

    document.getElementById("scoreCard").style.display = "none";

}

function loadSample() {

document.getElementById("userInput").value = `Starting Nmap 7.95

Nmap scan report for 192.168.1.15

Host is up.

PORT      STATE SERVICE
21/tcp open ftp
22/tcp open ssh
80/tcp open http
443/tcp open https
3306/tcp open mysql

Apache Version: 2.4.49
OpenSSH: 8.9
Operating System: Ubuntu 22.04

Timestamp: 2026-07-27 15:20:40`;

document.getElementById("charCount").innerText =
"Characters : " +
document.getElementById("userInput").value.length;

}

document.getElementById("userInput").addEventListener("input", function () {

    document.getElementById("charCount").innerText =
        "Characters : " + this.value.length;

});

const total = JSON.parse(localStorage.getItem("history")) || [];

document.getElementById("analysisCount").innerText =
    "Total Analyses : " + total.length;

document.getElementById("fileInput").addEventListener("change", function (e) {

    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (event) {

        document.getElementById("userInput").value = event.target.result;

        document.getElementById("charCount").innerText =
            "Characters : " + event.target.result.length;

    };

    reader.readAsText(file);

});