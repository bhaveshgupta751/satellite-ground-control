// =====================================================
// CanSat Ground Control Software
// script.js - Part 1
// =====================================================

// -------------------------------
// Global Variables
// -------------------------------

let telemetryRunning = false;
let telemetryTimer = null;

let altitude = 1000;
let temperature = 28;
let pressure = 1013;
let battery = 100;

let latitude = 17.3850;
let longitude = 78.4867;

let roll = 0;
let pitch = 0;
let yaw = 0;

let previousAltitude = altitude;
let csvData = [];

// -------------------------------
// HTML Elements
// -------------------------------

const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");

const statusText = document.getElementById("status");
const telemetryStatus = document.getElementById("telemetryStatus");

// -------------------------------
// Mission Buttons
// -------------------------------

document.getElementById("separation").onclick = function () {

    statusText.innerHTML = "✅ Payload Separated Successfully";

};

document.getElementById("parachute").onclick = function () {

    statusText.innerHTML = "🚨 Emergency Parachute Activated";

};

document.getElementById("redundant").onclick = function () {

    statusText.innerHTML = "🛰 Redundant System Activated";

};

// -------------------------------
// Start Telemetry
// -------------------------------

startBtn.onclick = startTelemetry;

function startTelemetry() {

    if (telemetryRunning) return;

    telemetryRunning = true;

    telemetryStatus.innerHTML = "🟢 Telemetry Running";

    startBtn.disabled = true;
    stopBtn.disabled = false;

    telemetryTimer = setInterval(updateTelemetry,1000);

}

// -------------------------------
// Stop Telemetry
// -------------------------------

stopBtn.onclick = stopTelemetry;

function stopTelemetry(){

    telemetryRunning = false;

    clearInterval(telemetryTimer);

    telemetryStatus.innerHTML = "🔴 Telemetry Stopped";

    startBtn.disabled = false;
    stopBtn.disabled = true;

}

// -------------------------------
// Telemetry Simulation
// -------------------------------

function updateTelemetry(){

    previousAltitude = altitude;

    altitude = Math.max(0, altitude - Math.random()*5);

    temperature = 25 + Math.random()*10;

    pressure = 1000 + Math.random()*20;

    battery = Math.max(0, battery - 0.05);

    latitude += (Math.random()-0.5)/1000;

    longitude += (Math.random()-0.5)/1000;

    roll = Math.random()*360;

    pitch = Math.random()*180-90;

    yaw = Math.random()*360;

    const descentRate = previousAltitude - altitude;

    updateTelemetryDisplay();

    updateGraphs(descentRate);

    updateGPS();

    updateErrorCode(descentRate);

    saveTelemetry();

}

// -------------------------------
// Update Dashboard Values
// -------------------------------

function updateTelemetryDisplay(){

    document.getElementById("altitude").innerHTML = altitude.toFixed(2);

    document.getElementById("temperature").innerHTML = temperature.toFixed(1);

    document.getElementById("pressure").innerHTML = pressure.toFixed(1);

    document.getElementById("battery").innerHTML = battery.toFixed(1);

    document.getElementById("lat").innerHTML = latitude.toFixed(5);

    document.getElementById("lon").innerHTML = longitude.toFixed(5);

    document.getElementById("roll").innerHTML = roll.toFixed(1);

    document.getElementById("pitch").innerHTML = pitch.toFixed(1);

    document.getElementById("yaw").innerHTML = yaw.toFixed(1);

    document.getElementById("rollValue").innerHTML = roll.toFixed(1);

    document.getElementById("pitchValue").innerHTML = pitch.toFixed(1);

    document.getElementById("yawValue").innerHTML = yaw.toFixed(1);

}

// -------------------------------
// Update Graphs
// -------------------------------

function updateGraphs(descentRate){

    updateChart(charts.altitude, altitude);

    updateChart(charts.temperature, temperature);

    updateChart(charts.pressure, pressure);

    updateChart(charts.battery, battery);

    updateChart(charts.descent, descentRate);

}

// =====================================================
// script.js - Part 2
// GPS • Camera • Export • Reset
// =====================================================

// -------------------------------
// GPS MAP
// -------------------------------

const map = L.map("map").setView([latitude, longitude], 16);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap Contributors"
}).addTo(map);

const marker = L.marker([latitude, longitude]).addTo(map);

function updateGPS(){

    marker.setLatLng([latitude, longitude]);

    map.panTo([latitude, longitude],{
        animate:true,
        duration:1
    });

}

// -------------------------------
// CAMERA
// -------------------------------

const video = document.getElementById("video");

async function startCamera(){

    try{

        const stream = await navigator.mediaDevices.getUserMedia({

            video:true,

            audio:false

        });

        video.srcObject = stream;

    }

    catch(error){

        console.error("Camera Error :",error);

        statusText.innerHTML="⚠ Camera Permission Denied";

    }

}

startCamera();

// -------------------------------
// SAVE TELEMETRY
// -------------------------------

function saveTelemetry(){

    csvData.push({

        time:new Date().toLocaleTimeString(),

        altitude:altitude.toFixed(2),

        temperature:temperature.toFixed(2),

        pressure:pressure.toFixed(2),

        battery:battery.toFixed(2),

        latitude:latitude.toFixed(6),

        longitude:longitude.toFixed(6),

        roll:roll.toFixed(2),

        pitch:pitch.toFixed(2),

        yaw:yaw.toFixed(2)

    });

}

// -------------------------------
// EXPORT CSV
// -------------------------------

document.getElementById("exportCSV").onclick=function(){

    if(csvData.length===0){

        alert("No telemetry available.");

        return;

    }

    let csv="Time,Altitude,Temperature,Pressure,Battery,Latitude,Longitude,Roll,Pitch,Yaw\n";

    csvData.forEach(row=>{

        csv+=`${row.time},${row.altitude},${row.temperature},${row.pressure},${row.battery},${row.latitude},${row.longitude},${row.roll},${row.pitch},${row.yaw}\n`;

    });

    const blob=new Blob([csv],{

        type:"text/csv"

    });

    const link=document.createElement("a");

    link.href=URL.createObjectURL(blob);

    link.download="Telemetry_Log.csv";

    link.click();

};

// -------------------------------
// EXPORT GRAPH
// -------------------------------

document.getElementById("exportGraph").onclick=function(){

    const canvas=document.getElementById("altitudeChart");

    const image=canvas.toDataURL("image/png");

    const link=document.createElement("a");

    link.href=image;

    link.download="Altitude_Graph.png";

    link.click();

};

// -------------------------------
// RESET BUTTON
// -------------------------------

document.getElementById("resetPacket").onclick=function(){

    altitude=1000;

    battery=100;

    temperature=28;

    pressure=1013;

    latitude=17.3850;

    longitude=78.4867;

    roll=0;

    pitch=0;

    yaw=0;

    csvData=[];

    resetCharts();

    updateTelemetryDisplay();

    marker.setLatLng([latitude,longitude]);

    map.setView([latitude,longitude],16);

    statusText.innerHTML="🔄 Packet Reset Successful";

};

// -------------------------------
// SYNC TIME
// -------------------------------

document.getElementById("syncTime").onclick=function(){

    const now=new Date();

    statusText.innerHTML=
    "🕒 PC Time Synced : "+
    now.toLocaleTimeString();

};

// =====================================================
// script.js - Part 3
// Error Code • Initialization • Final Polish
// =====================================================

// -------------------------------
// ERROR CODE SYSTEM
// -------------------------------

function updateErrorCode(descentRate){

    let error = "";

    // Digit 1 - Descent Rate
    if(descentRate >= 8 && descentRate <= 10){
        error += "0";
    }else{
        error += "1";
    }

    // Digit 2 - GPS Availability
    if(latitude !== 0 && longitude !== 0){
        error += "0";
    }else{
        error += "1";
    }

    // Digit 3 - Payload Separation
    if(statusText.innerHTML.includes("Payload Separated")){
        error += "0";
    }else{
        error += "1";
    }

    // Digit 4 - Emergency Parachute
    if(statusText.innerHTML.includes("Emergency Parachute")){
        error += "1";
    }else{
        error += "0";
    }

    const errorDisplay = document.getElementById("errorCode");

    errorDisplay.textContent = error;

    if(error === "0000"){

        errorDisplay.style.color = "#00ff00";

    }
    else if(error === "0001"){

        errorDisplay.style.color = "#ffcc00";

    }
    else{

        errorDisplay.style.color = "#ff3333";

    }

}

// -------------------------------
// INITIALIZE BUTTON STATES
// -------------------------------

window.onload = function(){

    stopBtn.disabled = true;

    telemetryStatus.innerHTML = "🔴 Telemetry Stopped";

    statusText.innerHTML = "System Ready";

};

// -------------------------------
// SAFETY CHECK
// -------------------------------

setInterval(function(){

    if(battery <= 10){

        statusText.innerHTML = "⚠ Low Battery Warning";

    }

    if(altitude <= 50){

        statusText.innerHTML = "⚠ Landing Phase";

    }

},1000);

// -------------------------------
// AUTO RESET AFTER LANDING
// -------------------------------

function landingCheck(){

    if(altitude <= 0){

        stopTelemetry();

        statusText.innerHTML =
        "✅ Mission Completed Successfully";

    }

}

// -------------------------------
// OVERRIDE updateTelemetry
// -------------------------------

// Save the existing function
const originalUpdateTelemetry = updateTelemetry;

// Replace it with a wrapped version
updateTelemetry = function(){

    originalUpdateTelemetry();

    landingCheck();

};

// -------------------------------
// RESET ERROR CODE
// -------------------------------

function resetErrorSystem(){

    document.getElementById("errorCode").textContent = "0000";

    document.getElementById("errorCode").style.color = "#00ff00";

}

// Extend reset button
document.getElementById("resetPacket").addEventListener("click",function(){

    resetErrorSystem();

});

// -------------------------------
// CONSOLE MESSAGE
// -------------------------------

console.log("==================================");
console.log("CanSat Ground Control Software");
console.log("Version 1.0");
console.log("Status : READY");
console.log("==================================");

