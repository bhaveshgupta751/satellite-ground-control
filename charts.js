// ===========================================
// CanSat Ground Control Software
// charts.js
// ===========================================

const charts = {};

// Maximum number of points displayed
const MAX_POINTS = 20;

// -------------------------------------------
// Create Chart
// -------------------------------------------

function createChart(canvasId, label, color) {

    const ctx = document.getElementById(canvasId).getContext("2d");

    return new Chart(ctx, {

        type: "line",

        data: {

            labels: [],

            datasets: [

                {

                    label: label,

                    data: [],

                    borderColor: color,

                    backgroundColor: color + "33",

                    borderWidth: 2,

                    pointRadius: 2,

                    pointHoverRadius: 5,

                    fill: true,

                    tension: 0.35

                }

            ]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            animation: false,

            plugins: {

                legend: {

                    labels: {

                        color: "#ffffff"

                    }

                }

            },

            scales: {

                x: {

                    ticks: {

                        color: "#ffffff"

                    },

                    grid: {

                        color: "#334155"

                    }

                },

                y: {

                    ticks: {

                        color: "#ffffff"

                    },

                    grid: {

                        color: "#334155"

                    }

                }

            }

        }

    });

}

// -------------------------------------------
// Create All Charts
// -------------------------------------------

charts.altitude = createChart(
    "altitudeChart",
    "Altitude (m)",
    "#00ff88"
);

charts.temperature = createChart(
    "temperatureChart",
    "Temperature (°C)",
    "#ff9800"
);

charts.pressure = createChart(
    "pressureChart",
    "Pressure (hPa)",
    "#2196f3"
);

charts.battery = createChart(
    "batteryChart",
    "Battery (%)",
    "#e91e63"
);

charts.descent = createChart(
    "descentChart",
    "Descent Rate (m/s)",
    "#9c27b0"
);

// -------------------------------------------
// Update Any Chart
// -------------------------------------------

function updateChart(chart, value) {

    const time = new Date().toLocaleTimeString();

    chart.data.labels.push(time);

    chart.data.datasets[0].data.push(value);

    if (chart.data.labels.length > MAX_POINTS) {

        chart.data.labels.shift();

        chart.data.datasets[0].data.shift();

    }

    chart.update();

}

// -------------------------------------------
// Reset All Charts
// -------------------------------------------

function resetCharts() {

    Object.values(charts).forEach(chart => {

        chart.data.labels = [];

        chart.data.datasets[0].data = [];

        chart.update();

    });

}

