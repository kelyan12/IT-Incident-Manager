// PANELS
var incidentDetailsPanel = document.getElementById("incident-details");
var incidentCreatePanel = document.getElementById("incident-create");

// LISTE INCIDENTS
var incidentListPanel = document.getElementsByClassName("incident-list-panel")[0];

// FORMULAIRE
var createForm = document.getElementsByClassName("incident-form")[0];
var titleInput = createForm.getElementsByTagName("input")[0];
var descriptionInput = createForm.getElementsByTagName("textarea")[0];
var prioritySelect = createForm.getElementsByTagName("select")[0];

// TOGGLE PANELS
function showCreate() {
    incidentDetailsPanel.classList.add("hidden");
    incidentCreatePanel.classList.remove("hidden");
}

function showDetails() {
    incidentCreatePanel.classList.add("hidden");
    incidentDetailsPanel.classList.remove("hidden");
}

// CHARGER INCIDENTS
async function loadIncidents() {
    var res = await fetch("http://localhost:5000/api/incidents");
    var incidents = await res.json();

    // vider liste
    incidentListPanel.innerHTML = "<h3>All Incidents</h3>";

    for (var i = 0; i < incidents.length; i++) {
        var incident = incidents[i];
        var card = document.createElement("div");
        card.className = "incident-card";
        if (incident.status === "Open") card.className += " active";

        card.innerHTML = "<strong>#INC-" + String(incident.id).padStart(3, "0") + "</strong>" +
                         "<p>" + incident.title + "</p>" +
                         "<span class='badge " + incident.priority.toLowerCase() + "'>" + incident.priority + "</span>";

        // clic pour voir détail
        (function(inc){
            card.onclick = function() { showIncidentDetails(inc); }
        })(incident);

        incidentListPanel.appendChild(card);
    }
}

// AFFICHER DETAIL INCIDENT
function showIncidentDetails(incident) {
    showDetails();

    incidentDetailsPanel.getElementsByClassName("incident-title")[0]
        .getElementsByTagName("h3")[0].textContent = "#INC-" + String(incident.id).padStart(3, "0");

    incidentDetailsPanel.getElementsByClassName("badge")[0].textContent = incident.status;

    incidentDetailsPanel.getElementsByTagName("h4")[0].textContent = incident.title;
    incidentDetailsPanel.getElementsByClassName("subtitle")[0].textContent = incident.description;
}

// CREER INCIDENT
createForm.onsubmit = async function(e) {
    e.preventDefault();

    var incident = {
        title: titleInput.value,
        description: descriptionInput.value,
        priority: prioritySelect.value
    };

    await fetch("http://localhost:5000/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(incident)
    });

    // reset + mise à jour
    createForm.reset();
    loadIncidents();
    showDetails();
}

loadIncidents();
