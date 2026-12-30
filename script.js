// LIVE CLOCK

function updateClock() {
    const clock = document.getElementById("clock");

    if (clock) {
        clock.textContent = new Date().toLocaleTimeString();
    }
}

updateClock();
setInterval(updateClock, 1000);


// ROVER DATA

const rovers = [
    {
        id: "R-01",
        zone: "Library",
        status: "Online",
        battery: 92,
        temperature: 32,
        sonar: 120,
        speed: 1.2,
        distance: 2.4
    },
    {
        id: "R-02",
        zone: "Admin Block",
        status: "Online",
        battery: 78,
        temperature: 35,
        sonar: 95,
        speed: 0.9,
        distance: 1.8
    },
    {
        id: "R-03",
        zone: "R&D Block",
        status: "Online",
        battery: 65,
        temperature: 38,
        sonar: 140,
        speed: 1.5,
        distance: 3.1
    },
    {
        id: "R-04",
        zone: "Hostel Gate",
        status: "Online",
        battery: 84,
        temperature: 33,
        sonar: 110,
        speed: 1.1,
        distance: 2.0
    },
    {
        id: "R-05",
        zone: "Food Court",
        status: "Online",
        battery: 48,
        temperature: 41,
        sonar: 75,
        speed: 0.7,
        distance: 1.5
    },
    {
        id: "R-06",
        zone: "Sports Arena",
        status: "Online",
        battery: 89,
        temperature: 31,
        sonar: 160,
        speed: 1.3,
        distance: 2.8
    }
];

let selectedRover = rovers[0];

let historyData = [];

let selectedMetric = "battery";


// INITIAL TELEMETRY HISTORY

function initializeHistory() {
    historyData = [];

    for (let i = 0; i < 12; i++) {
        historyData.push({
            battery: selectedRover.battery,
            temperature: selectedRover.temperature,
            sonar: selectedRover.sonar,
            speed: selectedRover.speed
        });
    }
}


// DISPLAY FLEET TABLE

function renderFleet() {

    const body = document.getElementById("fleet-body");
    const searchInput = document.getElementById("rover-search");

    if (!body || !searchInput) return;

    const search = searchInput.value.toLowerCase();

    body.innerHTML = "";

    rovers.filter(rover =>
        rover.id.toLowerCase().includes(search) ||
        rover.zone.toLowerCase().includes(search)
    ).forEach(rover => {

        const row = document.createElement("tr");

        if (rover.id === selectedRover.id) {
            row.classList.add("selected-row");
        }

        row.innerHTML = `
            <td>${rover.id}</td>
            <td>${rover.zone}</td>
            <td>${rover.status}</td>
            <td>${rover.battery.toFixed(0)}%</td>
            <td>${rover.temperature.toFixed(1)}°C</td>
            <td>${rover.sonar.toFixed(0)} cm</td>
            <td>${rover.speed.toFixed(1)} m/s</td>
        `;

        row.addEventListener("click", () => {

            selectedRover = rover;

            initializeHistory();

            renderFleet();
            updateTelemetry();
            updateActiveZone();
            drawChart();
        });

        body.appendChild(row);
    });
}


// UPDATE DASHBOARD SUMMARY

function updateDashboard() {

    const online = rovers.filter(
        rover => rover.status === "Online"
    ).length;

    const averageBattery =
        rovers.reduce((sum, rover) => sum + rover.battery, 0) /
        rovers.length;

    const distance =
        rovers.reduce((sum, rover) => sum + rover.distance, 0);

    document.getElementById("online-count").textContent =
        `${online} / ${rovers.length}`;

    document.getElementById("average-battery").textContent =
        averageBattery.toFixed(0) + "%";

    document.getElementById("distance").textContent =
        distance.toFixed(1) + " km";

    document.getElementById("alert-count").textContent =
        rovers.filter(rover => rover.status !== "Online").length;

    renderFleet();
}


// UPDATE SELECTED ROVER TELEMETRY

function updateTelemetry() {

    document.getElementById("selected-rover").textContent =
        selectedRover.id;

    document.getElementById("battery-value").textContent =
        selectedRover.battery.toFixed(0) + "%";

    document.getElementById("temperature-value").textContent =
        selectedRover.temperature.toFixed(0) + "°C";

    document.getElementById("sonar-value").textContent =
        selectedRover.sonar.toFixed(0) + " cm";

    document.getElementById("speed-value").textContent =
        selectedRover.speed.toFixed(1) + " m/s";
}


// TELEMETRY CHART

function drawChart() {

    const canvas = document.getElementById("telemetry-chart");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);

    const padding = 40;

    let values = historyData.map(item => item[selectedMetric]);

    if (values.length === 0) return;

    let minimum = Math.min(...values);
    let maximum = Math.max(...values);

    if (minimum === maximum) {
        minimum -= 10;
        maximum += 10;
    }

    const range = maximum - minimum;

    minimum -= range * 0.25;
    maximum += range * 0.25;

    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // DRAW GRID

    ctx.strokeStyle = "#263a55";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 4; i++) {

        const y = padding + (chartHeight / 4) * i;

        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
    }

    // DRAW Y-AXIS LABELS

    ctx.fillStyle = "#91a8c5";
    ctx.font = "11px Arial";
    ctx.textAlign = "right";

    for (let i = 0; i <= 4; i++) {

        const value = maximum - (range + range * 0.5) * i / 4;

        const y = padding + (chartHeight / 4) * i;

        ctx.fillText(value.toFixed(1), padding - 8, y + 4);
    }

    // DRAW TELEMETRY LINE

    ctx.beginPath();

    values.forEach((value, index) => {

        const x = padding +
            (index / Math.max(values.length - 1, 1)) * chartWidth;

        const y = padding +
            ((maximum - value) / (maximum - minimum)) * chartHeight;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });

    ctx.strokeStyle = "#438cff";
    ctx.lineWidth = 3;
    ctx.stroke();

    // DRAW DATA POINTS

    values.forEach((value, index) => {

        const x = padding +
            (index / Math.max(values.length - 1, 1)) * chartWidth;

        const y = padding +
            ((maximum - value) / (maximum - minimum)) * chartHeight;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);

        ctx.fillStyle = "#54a5ff";
        ctx.fill();
    });

}


// CHANGE CHART METRIC

function changeMetric() {

    const select = document.getElementById("metric-select");

    selectedMetric = select.value;

    drawChart();
}


// CAMPUS ZONE SELECTION

function updateActiveZone() {

    document.querySelectorAll(".zone-card").forEach(button => {

        button.classList.toggle(
            "active-zone",
            button.dataset.zone === selectedRover.zone
        );

    });

}


function setupZones() {

    document.querySelectorAll(".zone-card").forEach(button => {

        button.addEventListener("click", () => {

            const rover = rovers.find(
                item => item.zone === button.dataset.zone
            );

            if (rover) {

                selectedRover = rover;

                initializeHistory();

                renderFleet();
                updateTelemetry();
                updateActiveZone();
                drawChart();

            }

        });

    });

}


// SIMULATED TELEMETRY UPDATES

function updateHistory() {

    historyData.push({
        battery: selectedRover.battery,
        temperature: selectedRover.temperature,
        sonar: selectedRover.sonar,
        speed: selectedRover.speed
    });

    if (historyData.length > 12) {
        historyData.shift();
    }

    drawChart();
}


// DISPATCH MISSION BUTTON

function setupDispatch() {

    const button = document.getElementById("dispatch-button");

    button.addEventListener("click", () => {

        alert(
            "Mission dispatched successfully!\nSelected Rover: " +
            selectedRover.id +
            "\nCampus Zone: " +
            selectedRover.zone
        );

    });

}


// SEARCH ROVERS

function setupSearch() {

    document.getElementById("rover-search")
        .addEventListener("input", renderFleet);

}


// INITIALIZE WEBSITE

window.addEventListener("DOMContentLoaded", () => {

    initializeHistory();

    updateDashboard();

    updateTelemetry();

    setupSearch();

    setupZones();

    setupDispatch();

    document.getElementById("metric-select")
        .addEventListener("change", changeMetric);

    updateActiveZone();

    drawChart();

    window.addEventListener("resize", drawChart);

    // Update simulated chart history every 3 seconds.

    setInterval(updateHistory, 3000);

});