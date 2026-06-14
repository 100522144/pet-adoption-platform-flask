console.log("validaciones.js cargado");


//Convertir date a string
const toDatetimeLocal = (date) => {
  const pad = (n) => (n < 10 ? "0" : "") + n;
  let yyyy = date.getFullYear();
  let mm = pad(date.getMonth() + 1);
  let dd = pad(date.getDate());
  let hh = pad(date.getHours());
  let mi = pad(date.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
};

//Feca minima permitida: actual + 3 horas 
let minDateStr = (() => {
  let d = new Date();
  d.setHours(d.getHours() + 3);
  return toDatetimeLocal(d); 
})();

//Validación existe región
const validateRegion = (region) => {
  if (!region) return false;
  return true;
};

//Validación existe comuna 
const validateComuna = (comuna) => {
  if (!comuna) return false;
  return true;
};

//Validar secto: maximo 100 carcteres
const validateSector = (sector) => {
  if (sector === null || sector === undefined) return true; 
  let text = sector.trim();
  let lengthValid = text.length <= 100;
  return lengthValid;
};


//Validar nombre
const validateName = (name) => {
  if (!name) return false;
  let text = name.trim();
  let lengthValid = text.length >= 3 && text.length <= 200;
  return lengthValid;
};

//Validar email con el formato correcto
const validateEmail = (email) => {
  if (!email) return false;
  let lengthValid = email.length <= 100;
  let re = /^[\w.]+@[a-zA-Z_]+?\.[a-zA-Z]{2,3}$/;
  let formatValid = re.test(email);
  return lengthValid && formatValid;
};

//Validar telefono
const validatePhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return true;
  let re = /^\+\d{2,3}\.\d{8,10}$/;
  let formatValid = re.test(phoneNumber);
  return formatValid;
};


//Canales de contacto: maximo se pueden seleccionar 5
const validateContactar = (selectedValues, extraMap) => {
  let lengthValid = selectedValues.length <= 5;

  let extrasValid = true;
  //Campo  a rellenar por cada campo seleccionado
  for (const key of selectedValues) {
    let v = (extraMap[key] || "").trim();
    let thisValid = v.length >= 4 && v.length <= 50;
    extrasValid = thisValid;
  }
  return lengthValid && extrasValid;
};

// Tipo de mascota
const validateTipo = (tipo) => {
  if (!tipo) return false;
  return tipo === "gato" || tipo === "perro";
};

//Validar la cantidad
const validateCantidad = (cantidad) => {
  if (cantidad === null || cantidad === undefined) return false;
  let n = parseInt(cantidad, 10);
  let isValid = !isNaN(n) && n >= 1;
  return isValid;
};


//Validar la edad y la unidad de la edad (mes o año )
const validateEdadUnidad = (edad, unidad) => {
  if (!edad || !unidad) return false;
  let n = parseInt(edad, 10);
  let nValid = !isNaN(n) && n >= 1;
  let uValid = unidad === "meses" || unidad === "años";
  return nValid && uValid;
};

//Validar la fecha 
const validateFechaDisponible = (fechaStr) => {
  if (!fechaStr) return false;
  let isValid = fechaStr >= minDateStr;
  return isValid;
};

// Validar las fotos, entre 1 y 5
const validateFiles = (allFileInputs) => {
  if (!allFileInputs) return false;

  let totalFiles = 0;
  for (const inp of allFileInputs) {
    if (inp && inp.files) totalFiles += inp.files.length;
  }
  let lengthValid = totalFiles >= 1 && totalFiles <= 5;
  return lengthValid;
};


//Función para validar el formulario completo
const validateForm = () => {
//Obtener todos los campos del formulario
  let form = document.getElementById("form-aviso");
  let region = form["region"].value;
  let comuna = form["comuna"].value;
  let sector = form["sector"].value;

  let nombre = form["nombre"].value;
  let email = form["email"].value;
  let celular = form["celular"].value;

  //Seleción de canales de contacto
  let contactarSelect = form["contactar"];
  let selectedContactar = [];
  for (const opt of contactarSelect.options) {
    if (opt.selected) selectedContactar.push(opt.value);
  }

  //MExtra por cada canal seleccionado por el usuario
  let extraMap = {};
  for (const canal of selectedContactar) {
    let inputs = form.querySelectorAll(`[name="contactar_${canal}"]`);
    if (inputs.length > 0) {
      extraMap[canal] = inputs[0].value || "";
    }
  }
  //Datos de la mascota
  let tipo = form["tipo"].value;
  let cantidad = form["cantidad"].value;
  let edad = form["edad"].value;
  let unidad = form["unidad"].value;
  let fecha = form["fecha"].value;

  //Input de las fotos
  let allFileInputs = form.querySelectorAll('input[type="file"]');

  let invalidInputs = [];
  let isValid = true;
  const setInvalidInput = (inputName) => {
    invalidInputs.push(inputName);
    isValid = false;
  };

  //Ejecución de las validaciones
  if (!validateRegion(region)) setInvalidInput("Región");
  if (!validateComuna(comuna)) setInvalidInput("Comuna");
  if (!validateSector(sector)) setInvalidInput("Sector (≤ 100)");

  if (!validateName(nombre)) setInvalidInput("Nombre (3–200)");
  if (!validateEmail(email)) setInvalidInput("Email (formato y ≤ 100)");
  if (!validatePhoneNumber(celular)) setInvalidInput("Celular (+569.12345678)");

  if (!validateContactar(selectedContactar, extraMap)) {
    setInvalidInput("Contactar por (máx 5 e IDs 4–50)");
  }

  if (!validateTipo(tipo)) setInvalidInput("Tipo (gato/perro)");
  if (!validateCantidad(cantidad)) setInvalidInput("Cantidad (≥1)");
  if (!validateEdadUnidad(edad, unidad)) setInvalidInput("Edad (≥1) y unidad");
  if (!validateFechaDisponible(fecha)) setInvalidInput(`Fecha (≥ ${minDateStr.replace("T"," ")})`);

  if (!validateFiles(allFileInputs)) setInvalidInput("Fotos (1 a 5)");


  //Zona para los mensajes de las validaciones
  let validationBox = document.getElementById("val-box");
  let validationMessageElem = document.getElementById("val-msg");
  let validationListElem = document.getElementById("val-list");
  validationListElem.textContent = "";

  if (!isValid) {
    //Mostrar todos los campos inválidos
    for (const input of invalidInputs) {
      let li = document.createElement("li");
      li.innerText = input;
      validationListElem.append(li);
    }
    validationMessageElem.innerText = "Los siguientes campos son inválidos:";
    //Mensaje de error en rojo 
    validationBox.style.backgroundColor = "#ffdddd";
    validationBox.style.borderLeft = "6px solid #f44336";
    validationBox.hidden = false;
  } else {
    //Formulario existoso
    validationMessageElem.innerText = "¡Formulario válido! ¿Deseas enviarlo o volver?";
    validationListElem.textContent = "";
    //Boton de enviar 
    let submitButton = document.createElement("button");
    submitButton.innerText = "Enviar";
    submitButton.style.marginRight = "10px";
    submitButton.addEventListener("click", () => {
      alert("Hemos recibido la información. ¡Gracias!");
      //Redirección a inicio
      window.location.href = "../index.html";
    });

    let backButton = document.createElement("button");
    backButton.innerText = "Volver";
    backButton.addEventListener("click", () => {
      validationBox.hidden = true; 
    });

    validationListElem.appendChild(submitButton);
    validationListElem.appendChild(backButton);

    //Mensaje si el formulario esta bien en verde
    validationBox.style.backgroundColor = "#ddffdd";
    validationBox.style.borderLeft = "6px solid #4CAF50";
    validationBox.hidden = false;
  }
};
//Validar al hacer click en enviar
let submitBtn = document.getElementById("submit-btn");
if (submitBtn) {
  submitBtn.addEventListener("click", validateForm);
}





document.addEventListener("DOMContentLoaded", () => {
  const selRegion = document.getElementById("region");
  const selComuna = document.getElementById("comuna");

  console.log("[Init Región/Comuna]", {
    regionExists: !!selRegion,
    comunaExists: !!selComuna,
    datasetDefined: typeof window.region_comuna !== "undefined" && Array.isArray(window.region_comuna.regiones)
  });
  //Validar quee existan las comunas y regiones 
  if (!selRegion || !selComuna) {
    return;
  }
  if (!(window.region_comuna && Array.isArray(window.region_comuna.regiones))) {
    return;
  }

  //Llenar el select de regiones
  const regiones = window.region_comuna.regiones; 
  selRegion.innerHTML = "";
  const opt0 = document.createElement("option");
  opt0.value = "";
  opt0.textContent = "Seleccione una región";
  selRegion.appendChild(opt0);

  regiones.forEach((r) => {
    const op = document.createElement("option");

    op.value = r.nombre;
    op.textContent = r.nombre;
    selRegion.appendChild(op);
  });

  //Mostrar las comunas en funcion de la región que se ha selecionado
  const fillComunas = (regionNombre) => {
    selComuna.innerHTML = "";
    const optx = document.createElement("option");
    optx.value = "";
    optx.textContent = "Seleccione una comuna";
    selComuna.appendChild(optx);

    if (!regionNombre) return;

    //Buscar la región
    const rSel = regiones.find(r => (r.nombre || "").trim() === (regionNombre || "").trim());
    const lista = rSel ? (rSel.comunas || []) : [];
    //Rellener todas las opciones de comunas
    lista.forEach((c) => {
      const op = document.createElement("option");
      op.value = c.nombre;   
      op.textContent = c.nombre;
      selComuna.appendChild(op);
    });

    console.log(`Comunas para "${regionNombre}":`, lista.length);
  };

  selRegion.addEventListener("change", () => fillComunas(selRegion.value));


  selRegion.value = "";
  fillComunas("");
});





document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-aviso");
  const btn  = document.getElementById("submit-btn");

  console.log("Wiring handlers...", { formExists: !!form, btnExists: !!btn });


  if (btn) {
    btn.addEventListener("click", () => {
      console.log("CLICK en submit-btn");
      validateForm();
    });
  }






//Añadir URL para contactar en cada canal seleccionado
document.addEventListener("DOMContentLoaded", () => {
  const sel = document.getElementById("contactar");
  const extra = document.getElementById("contactar-extra");
  if (!sel || !extra) return;
//Etiquetas para cada canal
  const texto = {
    whatsapp: "WhatsApp",
    telegram: "Telegram",
    x: "X (Twitter)",
    instagram: "Instagram",
    tiktok: "TikTok",
    otro: "Otra"
  };

  //Place holders para cada canal

  const placeholders = {
    whatsapp: "https://wa.me/569XXXXXXXX",
    telegram: "https://t.me/usuario",
    x: "https://x.com/usuario",
    instagram: "https://instagram.com/usuario",
    tiktok: "https://tiktok.com/@usuario",
    otro: "URL o usuario"
  };
  //Volver a poner el campo vacío para cada opción
  function rebuildExtraFields() {
    extra.innerHTML = "";

    for (const opt of sel.options) {
      if (!opt.selected) continue;

      const key = opt.value; 
      const id = "contactar_" + key; 

      const wrap = document.createElement("div");
      wrap.style.margin = "6px 0";

      const label = document.createElement("label");
      label.htmlFor = id;
      label.textContent = `Enlace/usuario para ${texto[key] || key}: `;
      const input = document.createElement("input");
      input.type = "text";
      input.id = id;
      input.name = id; 
      input.placeholder = placeholders[key] || "Enlace o usuario";
      input.maxLength = 50; 
      input.style.width = "100%";

      wrap.appendChild(label);
      wrap.appendChild(input);
      extra.appendChild(wrap);
    }
  }
  //Inicializar
  rebuildExtraFields();
  sel.addEventListener("change", rebuildExtraFields);
});
})