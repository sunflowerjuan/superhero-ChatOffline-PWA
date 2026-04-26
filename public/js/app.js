var url = window.location.href;
var swLocation = "/sw.js";

if (navigator.serviceWorker) {
  if (url.includes("localhost")) {
    swLocation = "/sw.js";
  }

  navigator.serviceWorker.register(swLocation);
}

// Referencias de jQuery
var titulo = $("#titulo");
var nuevoBtn = $("#nuevo-btn");
var salirBtn = $("#salir-btn");
var cancelarBtn = $("#cancel-btn");
var postBtn = $("#post-btn");
var avatarSel = $("#seleccion");
var timeline = $("#timeline");

var modal = $("#modal");
var modalAvatar = $("#modal-avatar");
var avatarBtns = $(".seleccion-avatar");
var txtMensaje = $("#txtMensaje");

// El usuario contiene el ID del heroe seleccionado
var usuario;

function mostrarToast(mensaje, tipo) {
  $.mdtoast(mensaje, {
    interaction: true,
    interactionTimeout: 2000,
    actionText: "OK",
    type: tipo,
  });
}

function manejarError(mensaje, error) {
  console.error(mensaje, error);
  mostrarToast(mensaje, "error");
}

function limpiarMensajesHTML() {
  timeline.empty();
}

// ===== Codigo de la aplicacion
function crearMensajeHTML(mensaje, personaje) {
  var content = `
    <li class="animated fadeIn fast">
        <div class="avatar">
            <img src="img/avatars/${personaje}.jpg">
        </div>
        <div class="bubble-container">
            <div class="bubble">
                <h3>@${personaje}</h3>
                <br/>
                ${mensaje}
            </div>
            
            <div class="arrow"></div>
        </div>
    </li>
    `;

  timeline.prepend(content);
  cancelarBtn.click();
}

function enviarNuevoMensaje(user, mensaje) {
  var data = {
    mensaje: mensaje,
    user: user,
  };

  return fetch("api", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })
    .then(function (res) {
      return res.json().then(function (body) {
        return {
          ok: res.ok,
          body: body,
        };
      });
    })
    .then(function (result) {
      if (!result.ok || !result.body.ok) {
        throw new Error(
          result.body.error || "No fue posible enviar el mensaje.",
        );
      }

      crearMensajeHTML(mensaje, user);

      if (result.body.offline) {
        mostrarToast(
          "Mensaje guardado offline. Se sincronizara cuando vuelva la conexion.",
          "warning",
        );
      }

      return result.body;
    })
    .catch(function (err) {
      manejarError("No fue posible enviar el mensaje.", err);
      throw err;
    });
}

// Globals
function logIn(ingreso) {
  if (ingreso) {
    nuevoBtn.removeClass("oculto");
    salirBtn.removeClass("oculto");
    timeline.removeClass("oculto");
    avatarSel.addClass("oculto");
    modalAvatar.attr("src", "img/avatars/" + usuario + ".jpg");
  } else {
    nuevoBtn.addClass("oculto");
    salirBtn.addClass("oculto");
    timeline.addClass("oculto");
    avatarSel.removeClass("oculto");

    titulo.text("Seleccione Personaje");
  }
}

// Seleccion de personaje
avatarBtns.on("click", function () {
  usuario = $(this).data("user");

  titulo.text("@" + usuario);

  logIn(true);
});

// Boton de salir
salirBtn.on("click", function () {
  logIn(false);
});

// Boton de nuevo mensaje
nuevoBtn.on("click", function () {
  modal.removeClass("oculto");
  modal.animate(
    {
      marginTop: "-=1000px",
      opacity: 1,
    },
    200,
  );
});

// Boton de cancelar mensaje
cancelarBtn.on("click", function () {
  if (!modal.hasClass("oculto")) {
    modal.animate(
      {
        marginTop: "+=1000px",
        opacity: 0,
      },
      200,
      function () {
        modal.addClass("oculto");
        txtMensaje.val("");
      },
    );
  }
});

// Boton de enviar mensaje
postBtn.on("click", function () {
  var mensaje = txtMensaje.val();
  if (mensaje.length === 0) {
    cancelarBtn.click();
    return;
  }

  enviarNuevoMensaje(usuario, mensaje)
    .then(function (respuesta) {
      console.log("app.js", respuesta);
    })
    .catch(function () {
      return;
    });
});

// Obtener mensajes del servidor
function getMensajes() {
  fetch("api")
    .then(function (res) {
      return res.json().then(function (body) {
        return {
          ok: res.ok,
          body: body,
        };
      });
    })
    .then(function (result) {
      if (!result.ok) {
        throw new Error(
          result.body.error || "No fue posible obtener los mensajes.",
        );
      }

      limpiarMensajesHTML();

      console.log(result.body);
      result.body.forEach(function (post) {
        crearMensajeHTML(post.mensaje, post.user);
      });
    })
    .catch(function (err) {
      manejarError("No se pudieron obtener los mensajes mas recientes.", err);
    });
}

getMensajes();

// Detectar cambios de conexion
function isOnline() {
  if (navigator.onLine) {
    mostrarToast("Online", "success");
  } else {
    mostrarToast("Offline", "warning");
  }
}

window.addEventListener("online", isOnline);
window.addEventListener("offline", isOnline);

if (navigator.serviceWorker) {
  navigator.serviceWorker.addEventListener("message", function (event) {
    if (!event.data || !event.data.message) {
      return;
    }

    var toastType = event.data.type === "WARNING" ? "warning" : "error";
    mostrarToast(event.data.message, toastType);
  });
}

isOnline();
