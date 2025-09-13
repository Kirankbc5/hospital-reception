// script.js (final merged)
document.addEventListener("DOMContentLoaded", () => {
  // -----------------------
  // Data
  // -----------------------
  let patients = [];
  let appointments = JSON.parse(localStorage.getItem("hospitalAppointments")) || [];

  const doctors = [
    { name: "Dr. Smith", department: "Cardiology" },
    { name: "Dr. Johnson", department: "Neurology" },
    { name: "Dr. Brown", department: "Orthopedics" },
    { name: "Dr. Davis", department: "Pediatrics" },
    { name: "Dr. Wilson", department: "Emergency" },
    { name: "Unassigned", department: "General" }
  ];

  // -----------------------
  // Tabs
  // -----------------------
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("tab-active"));
      tabContents.forEach((c) => c.classList.add("hidden"));
      btn.classList.add("tab-active");
      const target = document.getElementById(btn.dataset.tab + "-tab");
      if (target) target.classList.remove("hidden");
    });
  });

  // -----------------------
  // Render only today's appointments
  // -----------------------
  function renderAppointments() {
    const tbody = document.getElementById("appointmentsTable");
    if (!tbody) return;

    tbody.innerHTML = "";
    const today = new Date().toISOString().split("T")[0];
    const todaysAppointments = appointments.filter((a) => a.date === today);

    if (todaysAppointments.length === 0) {
      tbody.innerHTML =
        `<tr><td colspan="6" class="text-center py-4 text-gray-500">No appointments for today</td></tr>`;
      return;
    }

    todaysAppointments.forEach((appt) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td class="px-6 py-4">${appt.time}</td>
        <td class="px-6 py-4">${appt.patientName}</td>
        <td class="px-6 py-4">${appt.doctorName}</td>
        <td class="px-6 py-4">${appt.department}</td>
        <td class="px-6 py-4">
          <span class="px-2 py-1 rounded-full ${getStatusColor(appt.status)}">
            ${appt.status}
          </span>
        </td>
        <td class="px-6 py-4">
          <button onclick="updateStatus(${appt.id}, 'Completed')" class="text-green-600 hover:underline">Complete</button>
          <button onclick="updateStatus(${appt.id}, 'Cancelled')" class="text-red-600 ml-2 hover:underline">Cancel</button>
        </td>
      `;
      tbody.appendChild(row);
    });
  }

  function getStatusColor(status) {
    switch (status) {
      case "Waiting":
        return "bg-yellow-500 text-white";
      case "Completed":
        return "bg-green-500 text-white";
      case "Cancelled":
        return "bg-red-500 text-white";
      default:
        return "bg-gray-300 text-gray-800";
    }
  }

  // -----------------------
  // Update status
  // -----------------------
  window.updateStatus = function (id, status) {
    const appt = appointments.find((a) => a.id === id);
    if (appt) {
      appt.status = status;
      localStorage.setItem("hospitalAppointments", JSON.stringify(appointments));
      renderAppointments();
      updateStats();
    }
  };

  // -----------------------
  // Update dashboard stats
  // -----------------------
  function updateStats() {
    const today = new Date().toISOString().split("T")[0];
    const todaysAppointments = appointments.filter((a) => a.date === today);

    const waiting = todaysAppointments.filter((a) => a.status === "Waiting").length;
    const completed = todaysAppointments.filter((a) => a.status === "Completed").length;
    const total = todaysAppointments.length;

    const patientCountEl = document.getElementById("patientCount");
    const waitingCountEl = document.getElementById("waitingCount");
    const completedCountEl = document.getElementById("completedCount");
    const totalCountEl = document.getElementById("totalCount");

    if (patientCountEl) patientCountEl.textContent = patients.length;
    if (waitingCountEl) waitingCountEl.textContent = waiting;
    if (completedCountEl) completedCountEl.textContent = completed;
    if (totalCountEl) totalCountEl.textContent = total;
  }

  // -----------------------
  // Storage sync (create.html → dashboard)
  // -----------------------
  window.addEventListener("storage", (e) => {
    if (e.key === "hospitalAppointments") {
      appointments = JSON.parse(e.newValue) || [];
      renderAppointments();
      updateStats();
    }
  });

  // -----------------------
  // Initial render
  // -----------------------
  renderAppointments();
  updateStats();
});
