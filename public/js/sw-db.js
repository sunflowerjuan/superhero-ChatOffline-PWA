// Utilidades para grabar PouchDB
const db = new PouchDB("mensajes");

function notificarClientes(payload) {
  return self.clients
    .matchAll({
      includeUncontrolled: true,
      type: "window",
    })
    .then(function (clients) {
      clients.forEach(function (client) {
        client.postMessage(payload);
      });
    });
}

function guardarMensaje(mensaje) {
  mensaje._id = new Date().toISOString();

  return db
    .put(mensaje)
    .then(() => {
      self.registration.sync.register("nuevo-post");

      const newResp = { ok: true, offline: true };

      return new Response(JSON.stringify(newResp), {
        headers: {
          "Content-Type": "application/json",
        },
      });
    })
    .catch(() => {
      notificarClientes({
        type: "ERROR",
        message: "No se pudo almacenar el mensaje para sincronizarlo offline.",
      });

      return new Response(
        JSON.stringify({
          ok: false,
          error: "No se pudo almacenar el mensaje para sincronizarlo offline.",
        }),
        {
          status: 500,
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
    });
}

// Postear mensajes a la API
function postearMensajes() {
  const posteos = [];

  return db.allDocs({ include_docs: true }).then((docs) => {
    docs.rows.forEach((row) => {
      const doc = row.doc;

      const fetchPom = fetch("api", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(doc),
      })
        .then((res) => {
          if (!res.ok) {
            throw new Error("No fue posible sincronizar el mensaje.");
          }

          return db.remove(doc);
        })
        .catch(() => {
          return notificarClientes({
            type: "ERROR",
            message: "No se pudo sincronizar uno de los mensajes pendientes.",
          });
        });

      posteos.push(fetchPom);
    }); // fin del foreach

    return Promise.all(posteos);
  });
}
