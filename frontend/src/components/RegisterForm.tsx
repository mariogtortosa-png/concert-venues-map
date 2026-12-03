import { useCallback, useEffect, useRef, useState } from "react";

interface RegisterFormProps {
  onClose: () => void;
  onCreated: () => void;
}

/*FUNCIÓN QUE NORMALIZA TEXTO QUITÁNDOLE ACÉNTOS Y ESPÁCIOS Y PASANDO A MINÚSCULA*/
function norm(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function RegisterForm({ onClose, onCreated }: RegisterFormProps) {
  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [capacity, setCapacity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState("");
  const [geoError, setGeoError] = useState("");
  const [invalidFields, setInvalidFields] = useState<string[]>([]);
  const errorsRef = useRef<HTMLUListElement>(null);

  const countryCodeRef = useRef<string>("");

  const standardAddress = useRef<string>("");
  const standardCity = useRef<string>("");

  /*FUNCIÓN PARA GEOCODIFICAR COORDENADAS DE DIRECCIÓN DADA*/
  const handleGeocode = useCallback(() => {
    /*si calle o ciudad están vacías no se ejecuta el resto*/
    if (!street.trim() || !city.trim() || !country.trim()) return;

    /*si el mapa no está cargado todavía no se ejecuta*/
    if (!window.google?.maps) {
      setGeoError("Mapa cargando, espera...");
      return;
    }

    const geocoder = new window.google.maps.Geocoder();

    geocoder.geocode(
      { address: `${street}, ${city}, ${country}`, language: "es" },
      (results, status) => {
        if (status === "OK" && results?.[0]) {
          /*LOGS PARA REVISAR GEOCODE*/
          /*LOGS PARA REVISAR GEOCODE*/
          /*LOGS PARA REVISAR GEOCODE*/
          console.log("formatted:", results[0].formatted_address);
          console.log("partial_match:", results[0].partial_match);
          console.log("location_type:", results[0].geometry.location_type);
          console.log("components:", results[0].address_components);
          console.log("country:", country);
          /*********************/
          /*********************/
          /*********************/

          /*ENCUENTRA EL COMPONENTE CON EL NOMBRE DEL PAÍS */
          const countryComp = results[0].address_components.find((c) =>
            c.types.includes("country"),
          );
          /*SI EL COMPONENTE EXISTE LO COMPARA CON EL ESCRITO POR EL USUARIO*/
          if (countryComp) {
            if (norm(country) !== norm(countryComp.long_name)) {
              setGeoError(
                "El país que has introducido es " +
                  country +
                  " pero se ha encontrado la dirección en " +
                  countryComp.long_name,
              );
              console.log(
                norm(country) +
                  " no coincide con " +
                  norm(countryComp.long_name),
              );
              return;
            }
          }

          /*PARTIAL_MATCH UNDEFINED SINGNIFICA QUE LA DIRECCIÓN COINCIDE EXACTAMENTE 
          + LOCATION TYPE SI NO ES APPROXIMATE SIGNIFICA QUE ENCONTRÓ UNA UBICACIÓN*/
          if (
            results[0].partial_match === undefined &&
            results[0].geometry.location_type !== "APPROXIMATE"
          ) {
            /*COMPRUEBA QUE LA DIRECCIÓN TENGA NÚMERO DE CALLE ANTES DE GEOCODIFICAR LAS COORDS*/
            const standardNum = results[0].address_components.find((c) =>
              c.types.includes("street_number"),
            );
            /*SI EXISTE EL NUM DE CALLE (ULTIMO CHECK), SETTEA LOS DATOS Y ESTANDARIZA LOS INPUTS DE USUARIO */
            if (standardNum) {
              const loc = results[0].geometry.location;
              setLatitude(String(loc.lat()));
              setLongitude(String(loc.lng()));
              setGeoError("");
              const standardStreet = results[0].address_components.find((c) =>
                c.types.includes("route"),
              );
              standardAddress.current = 
                standardStreet
                  ? standardStreet.long_name + ", " + standardNum.long_name
                  : street
              ;
              const cityComp = results[0].address_components.find((c) =>
                c.types.includes("locality"),
              );
              standardCity.current = cityComp ? cityComp.long_name : city;

              countryCodeRef.current = countryComp?.short_name ?? "";

              console.log("esto se manda a la BBDD: " + countryCodeRef.current);
            } else {
              setGeoError("Introduce el número de la calle");
            }
          } else {
            setGeoError("No se pudo validar la dirección, revísala");
          }
        } else if (status === "ZERO_RESULTS") {
          setGeoError("Sin resultados para la dirección :(");
          console.log(`ZERO_RESULTS: ${street}, ${city}, ${country}`);
        } else if (status === "OVER_QUERY_LIMIT") {
          setGeoError("Cuota de la API de Google excedida, prueba más tarde");
        } else {
          setGeoError("No se pudo validar la dirección, revísala");
          console.log(`Geocode fallido: ${status}`);
        }
      },
    );
  }, [street, city, country]);

  const addressComplete =
    street.trim() !== "" && city.trim() !== "" && country.trim() !== "";

  /*USE EFFECT QUE DISPARA LA GEOCODIFICACIÓN TRAS 800MS
DE QUE EL USUARIO TERMINE DE RELLENAR LOS CAMPOS 
CALLE, CIUDAD Y PAÍS */
  useEffect(() => {
    if (!addressComplete) return;
    const t = setTimeout(() => handleGeocode(), 800);
    return () => clearTimeout(t);
  }, [addressComplete, handleGeocode]);

  /* COMPROBACIONES DE QUE LOS DATOS ESTÁN OK Y LAS COORDENADAS NO ESTÁN VACÍAS */
  const hasCoords = latitude !== "" && longitude !== "";
  const geoOk = addressComplete && hasCoords && !geoError;

  const geoMsg = geoError
    ? geoError
    : !addressComplete
      ? "Introduce una dirección"
      : !hasCoords
        ? "Buscando dirección..."
        : "Dirección validada!";

  /*FUNCIÓN DISPARADA TRAS ENVIAR FORMULARIO*/
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors([]);
    setSuccess("");

    const frontErrs: string[] = [];
    const errorFields: string[] = [];
    const cap = Number(capacity);
    const lat = Number(latitude);
    const long = Number(longitude);

    if (!name.trim()) {
      frontErrs.push("El nombre de la sala no puede estar vacío");
      errorFields.push("nombre");
    }
    if (!street.trim()) {
      frontErrs.push("La calle no puede estar vacía");
      errorFields.push("dirección");
    }
    if (!city.trim()) {
      frontErrs.push("La ciudad no puede estar vacía");
      errorFields.push("ciudad");
    }
    if (!country.trim()) {
      frontErrs.push("El país no puede estar vacío");
      errorFields.push("pais");
    }
    if (!Number.isInteger(cap) || cap <= 0) {
      frontErrs.push("El aforo ha de ser entero y mayor de cero");
      errorFields.push("aforo");
    }
    if (!geoOk) {
      frontErrs.push("Espera a tener una dirección válida antes de guardar");
    }

    if (frontErrs.length > 0) {
      setErrors(frontErrs);
      setInvalidFields(errorFields);
      return;
    }

    const res = await fetch(`${import.meta.env.VITE_API_URL}/venues`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        street: standardAddress.current || street,
        city: standardCity.current || city,
        capacity: cap,
        phone: phone || null,
        email: email || null,
        latitude: lat,
        longitude: long,
        country: countryCodeRef.current,
      }),
    });

    /*SI LA RESPUESTA NO ES OK POR PARTE DEL SERVIDOR*/
    if (!res.ok) {
      const data = await res.json();
      setErrors(data.error ?? ["Error al crear"]);
      return;
    }

    /*DEVUELVE MENSAJE DE CREACIÓN EXITOSA ANTES DE CERRAR LA VENTANA*/
    const created = await res.json();
    setSuccess(`Sala ${created.name} creada con éxito`);
    setTimeout(() => {
      onCreated();
      onClose();
    }, 1200);
  }

  /*USE EFFECT PARA HACER FOCUS SI HAY ERRORES EN EL FORMULARIO*/
  useEffect(() => {
    if (errors.length > 0) {
      errorsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [errors]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {success && <p className="form-success">{success}</p>}

        <h2>Registrar Sala</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Nombre*
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setInvalidFields((prev) => prev.filter((f) => f !== "nombre"));
              }}
              placeholder="Nombre de la sala"
              className={invalidFields.includes("nombre") ? "input-error" : ""}
              aria-invalid={invalidFields.includes("nombre")}
            />
          </label>
          <label>
            Calle*
            <input
              type="text"
              value={street}
              onChange={(e) => {
                setStreet(e.target.value);
                setLatitude("");
                setLongitude("");
                setGeoError("");
                standardAddress.current = "";
              }}
              placeholder="Ejemplo 2"
            />
          </label>
          <label>
            Ciudad*
            <input
              type="text"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setLatitude("");
                setLongitude("");
                setGeoError("");
                standardCity.current = "";
              }}
              placeholder="Barcelona"
            />
          </label>
          <label>
            País*
            <input
              type="text"
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                setLatitude("");
                setLongitude("");
                setGeoError("");
                countryCodeRef.current = "";
              }}
              placeholder="España"
            />
          </label>
          <label>
            Aforo*
            <input
              type="text"
              inputMode="numeric"
              value={capacity}
              onChange={(e) => {
                setCapacity(e.target.value);
                setInvalidFields((prev) => prev.filter((f) => f !== "aforo"));
              }}
              placeholder="360"
              className={invalidFields.includes("aforo") ? "input-error" : ""}
              aria-invalid={invalidFields.includes("aforo")}
            />
          </label>
          <label>
            Teléfono
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="685948494"
            />
          </label>
          <label>
            Email
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sala@info.com"
            />
          </label>
          {geoMsg && (
            <p
              className={
                geoError
                  ? "form-status-error"
                  : geoOk
                    ? "form-status-ok"
                    : "form-status"
              }
            >
              {geoMsg}
            </p>
          )}

          {errors.length > 0 && (
            <ul className="form-errors" role="alert" ref={errorsRef}>
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          )}
          <button type="submit" className="save-btn" disabled={!geoOk}>
            Guardar
          </button>
          <button type="button" className="cancel-btn" onClick={onClose}>
            Cancelar
          </button>
        </form>
      </div>
    </div>
  );
}

export default RegisterForm;
