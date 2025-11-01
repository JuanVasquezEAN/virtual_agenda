// === Definición de constantes ===
const oForm = document.getElementById("contactForm");
const oNameInput = document.getElementById("name");
const oPhoneInput = document.getElementById("phone");
const oEmailInput = document.getElementById("email");
const oTypeInput = document.getElementById("type");
const oNotesInput = document.getElementById("notes");
const oListContainer = document.querySelector(".list .grid");
const oSearchInput = document.querySelector(".search input");
const oFilterButtons = document.querySelectorAll(".filters .pill");
const oModalToggle = document.getElementById("modalToggle");
const oFormTitle = document.getElementById("formTitle");
const oExportButton = document.querySelector("header .controls .btn:nth-child(2)");

// === Definición de variables ===
let aContacts = [];
let editingId = null;

// === Cargar contactos del localStorage ===
document.addEventListener("DOMContentLoaded", () => {
  const oSaved = localStorage.getItem("contacts");
  aContacts = oSaved ? JSON.parse(oSaved) : [];
  renderContacts(aContacts);
});

// === Guardar o actualizar contacto ===
oForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const oContactData = {
    id: editingId ?? Date.now(),
    name: oNameInput.value.trim(),
    phone: oPhoneInput.value.trim(),
    email: oEmailInput.value.trim(),
    type: oTypeInput.value,
    notes: oNotesInput.value.trim()
  };

  if (editingId) {
    aContacts = aContacts.map((c) => (c.id === editingId ? oContactData : c));
    editingId = null;
  } else {
    aContacts.push(oContactData);
  }

  localStorage.setItem("contacts", JSON.stringify(aContacts));
  renderContacts(aContacts);

  oForm.reset();
  oModalToggle.checked = false;
  oFormTitle.textContent = "Agregar contacto";
  showMessage("✅ Contacto guardado correctamente");
});

// === Renderizar contactos ===
function renderContacts(oList) {
  oListContainer.innerHTML = "";

  if (oList.length === 0) {
    oListContainer.innerHTML = '<p style="color:var(--muted);text-align:center">No hay contactos guardados.</p>';
    return;
  }

  oList.forEach((oContact) => {
    const oCard = document.createElement("article");
    oCard.className = "contact";
    oCard.innerHTML = `
      <div class="avatar">${oContact.name[0].toUpperCase()}</div>
      <div class="meta">
        <h3>${oContact.name}</h3>
        <p>${oContact.phone}${oContact.email ? ' • ' + oContact.email : ''}</p>
        <div class="tags"><span class="tag ${oContact.type}">${oContact.type}</span></div>
      </div>
      <div class="actions">
        <button class="icon-btn edit" title="Editar">✎</button>
        <button class="icon-btn delete" title="Eliminar">🗑</button>
      </div>
    `;

    // === Editar contacto ===
    oCard.querySelector(".edit").addEventListener("click", () => {
      editingId = oContact.id;
      oFormTitle.textContent = "Editar contacto";

      oNameInput.value = oContact.name;
      oPhoneInput.value = oContact.phone;
      oEmailInput.value = oContact.email;
      oTypeInput.value = oContact.type;
      oNotesInput.value = oContact.notes;

      oModalToggle.checked = true;
    });

    // === Eliminar contacto ===
    oCard.querySelector(".delete").addEventListener("click", () => {
      if (confirm(`¿Eliminar el contacto "${oContact.name}"?`)) {
        aContacts = aContacts.filter((c) => c.id !== oContact.id);
        localStorage.setItem("contacts", JSON.stringify(aContacts));

        renderContacts(aContacts);
        showMessage("🗑️ Contacto eliminado");
      }
    });

    oListContainer.appendChild(oCard);
  });
}

// === Búsqueda de contactos ===
oSearchInput.addEventListener("input", (e) => {
  const sValue = e.target.value.toLowerCase();
  const aFilteredContacts = aContacts.filter((c) =>
    c.name.toLowerCase().includes(sValue) || c.phone.includes(sValue)
  );
  renderContacts(aFilteredContacts);
});

// === Filtro por tipo ===
oFilterButtons.forEach((oButton) => {
  oButton.addEventListener("click", () => {
    oFilterButtons.forEach((b) => b.classList.remove("active"));
    oButton.classList.add("active");

    const type = oButton.textContent.toLowerCase();
    if (type === "todos") {renderContacts(aContacts)}
    else {renderContacts(aContacts.filter((c) => c.type === type));}
  });
});

// === Exportar contactos a CSV ===
oExportButton.addEventListener("click", () => {
  if (aContacts.length === 0) {
    showMessage("⚠️ No hay contactos para exportar");
    return;
  }

  const aHeaders = ["Nombre", "Teléfono", "Correo", "Tipo", "Notas"];
  const aRows = aContacts.map((c) => [
    `"${c.name}"`,
    `"${c.phone}"`,
    `"${c.email || ''}"`,
    `"${c.type}"`,
    `"${c.notes || ''}"`
  ]);

  const oCSV = [aHeaders, ...aRows].map((e) => e.join(",")).join("\n");
  const oBlob = new Blob([oCSV], { type: "text/csv;charset=utf-8;" });

  const oLink = document.createElement("a");
  oLink.href = URL.createObjectURL(oBlob);
  oLink.download = "contactos_virtual_agenda.csv";
  oLink.click();

  showMessage("📁 Archivo CSV exportado con éxito");
});

// === Mostrar mensajes flotantes temporales ===
function showMessage(sText) {
  const oMessage = document.createElement("div");
  oMessage.textContent = sText;
  oMessage.style.position = "fixed";
  oMessage.style.bottom = "20px";
  oMessage.style.right = "20px";
  oMessage.style.background = "var(--primary)";
  oMessage.style.color = "white";
  oMessage.style.padding = "10px 16px";
  oMessage.style.borderRadius = "8px";
  oMessage.style.boxShadow = "0 2px 8px rgba(0,0,0,0.2)";
  oMessage.style.zIndex = "9999";
  oMessage.style.fontSize = "14px";
  oMessage.style.transition = "opacity 0.3s";
  document.body.appendChild(oMessage);

  setTimeout(() => {
    oMessage.style.opacity = "0";
    setTimeout(() => oMessage.remove(), 300);
  }, 2500);
}
