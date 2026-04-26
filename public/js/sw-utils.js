// Guardar en el cache dinamico
function actualizaCacheDinamico(dynamicCache, req, res) {
  if (res.ok) {
    return caches.open(dynamicCache).then((cache) => {
      cache.put(req, res.clone());

      return res.clone();
    });
  } else {
    return res;
  }
}

// Cache with network update
function actualizaCacheStatico(staticCache, req, APP_SHELL_INMUTABLE) {
  if (APP_SHELL_INMUTABLE.includes(req.url)) {
    // No hace falta actualizar el inmutable
  } else {
    return fetch(req).then((res) => {
      return actualizaCacheDinamico(staticCache, req, res);
    });
  }
}

// Network with cache fallback / update
function manejoApiMensajes(cacheName, req) {
  if (req.clone().method === "POST") {
    // POSTEO de un nuevo mensaje

    if (self.registration.sync) {
      return req
        .clone()
        .text()
        .then((body) => {
          const bodyObj = JSON.parse(body);
          return guardarMensaje(bodyObj);
        });
    } else {
      return fetch(req);
    }
  } else {
    return fetch(req)
      .then((res) => {
        if (res.ok) {
          actualizaCacheDinamico(cacheName, req, res.clone());
          return res.clone();
        }

        return caches.match(req).then((cacheRes) => {
          if (cacheRes) {
            notificarClientes({
              type: "WARNING",
              message:
                "No se pudieron obtener los mensajes mas recientes. Se mostrara la ultima version en cache.",
            });
            return cacheRes;
          }

          return new Response(
            JSON.stringify({
              ok: false,
              error: "No fue posible obtener los mensajes.",
            }),
            {
              status: 503,
              headers: {
                "Content-Type": "application/json",
              },
            },
          );
        });
      })
      .catch(() => {
        return caches.match(req).then((cacheRes) => {
          if (cacheRes) {
            notificarClientes({
              type: "WARNING",
              message:
                "Sin conexion con el servidor. Se muestran mensajes almacenados en cache.",
            });
            return cacheRes;
          }

          return new Response(
            JSON.stringify({
              ok: false,
              error:
                "No fue posible obtener los mensajes ni desde la red ni desde cache.",
            }),
            {
              status: 503,
              headers: {
                "Content-Type": "application/json",
              },
            },
          );
        });
      });
  }
}
