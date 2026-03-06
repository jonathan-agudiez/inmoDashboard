import { useMemo, useState } from "react";
import { useSesion } from "../hooks/useSesion";
import { sesionService } from "../services/sesionService";
import { ModalConfirmacion } from "../components/ui/ModalConfirmacion";

const TIPOS_AVATAR = ["image/jpeg", "image/png", "image/webp"];
const MAX_MB_AVATAR = 2;

function inicialesUsuario(usuario) {
  const nombre = usuario?.name || usuario?.username || "U";
  return nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "U";
}

export function PerfilPagina() {
  const { usuario, actualizarUsuario, eliminarCuenta } = useSesion();

  const [formPerfil, setFormPerfil] = useState({
    name: usuario?.name || "",
    username: usuario?.username || "",
    email: usuario?.email || "",
  });
  const [formPassword, setFormPassword] = useState({
    password_actual: "",
    password_nueva: "",
    password_nueva_confirmation: "",
  });
  const [mensajePerfil, setMensajePerfil] = useState("");
  const [errorPerfil, setErrorPerfil] = useState("");
  const [mensajePassword, setMensajePassword] = useState("");
  const [errorPassword, setErrorPassword] = useState("");
  const [mensajeAvatar, setMensajeAvatar] = useState("");
  const [errorAvatar, setErrorAvatar] = useState("");
  const [subiendoAvatar, setSubiendoAvatar] = useState(false);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [previewAvatar, setPreviewAvatar] = useState("");
  const [mostrarConfirmEliminarCuenta, setMostrarConfirmEliminarCuenta] = useState(false);
  const [passwordEliminarCuenta, setPasswordEliminarCuenta] = useState("");
  const [errorEliminarCuenta, setErrorEliminarCuenta] = useState("");
  const [eliminandoCuenta, setEliminandoCuenta] = useState(false);

  const avatarSrc = useMemo(() => {
    if (previewAvatar) return previewAvatar;
    if (usuario?.avatar_path) return usuario.avatar_path;
    return "";
  }, [previewAvatar, usuario?.avatar_path]);

  function onChangePerfil(e) {
    const { name, value } = e.target;
    setFormPerfil((prev) => ({ ...prev, [name]: value }));
  }

  function onChangePassword(e) {
    const { name, value } = e.target;
    setFormPassword((prev) => ({ ...prev, [name]: value }));
  }

  async function guardarPerfil(e) {
    e.preventDefault();
    setMensajePerfil("");
    setErrorPerfil("");
    setGuardandoPerfil(true);
    try {
      const payload = {
        name: formPerfil.name.trim(),
        username: formPerfil.username.trim(),
        email: formPerfil.email.trim(),
      };
      const res = await sesionService.actualizarPerfil(payload);
      actualizarUsuario(res.user);
      setFormPerfil({
        name: res.user?.name || "",
        username: res.user?.username || "",
        email: res.user?.email || "",
      });
      setMensajePerfil("Perfil actualizado.");
    } catch (e2) {
      setErrorPerfil(e2?.data?.message || e2.message || "No se ha podido actualizar el perfil.");
    } finally {
      setGuardandoPerfil(false);
    }
  }

  async function guardarPassword(e) {
    e.preventDefault();
    setMensajePassword("");
    setErrorPassword("");

    if (formPassword.password_nueva !== formPassword.password_nueva_confirmation) {
      setErrorPassword("La confirmación de la nueva contraseña no coincide.");
      return;
    }

    setGuardandoPassword(true);
    try {
      const res = await sesionService.actualizarPassword(formPassword);
      setMensajePassword("Contraseña actualizada.");
      setFormPassword({ password_actual: "", password_nueva: "", password_nueva_confirmation: "" });
    } catch (e2) {
      setErrorPassword(e2?.data?.message || e2.message || "No se ha podido actualizar la contraseña.");
    } finally {
      setGuardandoPassword(false);
    }
  }

  async function onSeleccionAvatar(e) {
    const file = e.target.files?.[0];
    setMensajeAvatar("");
    setErrorAvatar("");
    if (!file) return;

    if (!TIPOS_AVATAR.includes(file.type)) {
      setErrorAvatar("Formato no válido. Usa JPG, PNG o WEBP.");
      e.target.value = "";
      return;
    }

    const maxBytes = MAX_MB_AVATAR * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorAvatar(`La imagen no puede superar ${MAX_MB_AVATAR} MB.`);
      e.target.value = "";
      return;
    }

    setPreviewAvatar(URL.createObjectURL(file));
    setSubiendoAvatar(true);
    try {
      const res = await sesionService.subirAvatar(file);
      actualizarUsuario(res.user);
      setMensajeAvatar("Avatar actualizado.");
      setPreviewAvatar("");
    } catch (e2) {
      setErrorAvatar(e2?.data?.message || e2.message || "No se ha podido subir el avatar.");
    } finally {
      setSubiendoAvatar(false);
      e.target.value = "";
    }
  }

  async function eliminarAvatar() {
    setMensajeAvatar("");
    setErrorAvatar("");
    setSubiendoAvatar(true);
    try {
      const res = await sesionService.eliminarAvatar();
      actualizarUsuario(res.user);
      setPreviewAvatar("");
      setMensajeAvatar("Avatar eliminado.");
    } catch (e2) {
      setErrorAvatar(e2?.data?.message || e2.message || "No se ha podido eliminar el avatar.");
    } finally {
      setSubiendoAvatar(false);
    }
  }



  async function confirmarEliminarCuenta() {
    setErrorEliminarCuenta("");
    if (!passwordEliminarCuenta) {
      setErrorEliminarCuenta("Debes indicar tu contraseña para eliminar la cuenta.");
      return;
    }

    setEliminandoCuenta(true);
    try {
      await eliminarCuenta({ password: passwordEliminarCuenta });
      window.location.href = "/login";
    } catch (e2) {
      setErrorEliminarCuenta(e2?.data?.message || e2.message || "No se ha podido eliminar la cuenta.");
    } finally {
      setEliminandoCuenta(false);
    }
  }
  return (

    <div className="space-y-4">
      <div className="card-glass p-4 md:p-5">
        <h2 className="text-lg font-semibold text-white">Mi perfil</h2>
        <p className="mt-1 text-sm text-slate-400">
          Gestiona tus datos de acceso y tu imagen de perfil. Cambios simples, validados y compatibles con el estilo del proyecto.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[340px_1fr]">
        <section className="card-glass p-4">
          <h3 className="text-base font-semibold text-white">Avatar y cuenta</h3>
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <div className="mb-3 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-slate-800 text-xl font-semibold text-white">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Avatar del usuario" className="h-full w-full object-cover" />
              ) : (
                <span>{inicialesUsuario(usuario)}</span>
              )}
            </div>
            <p className="text-sm font-medium text-white">{usuario?.name}</p>
            <p className="text-xs text-slate-400">@{usuario?.username || "sin-usuario"}</p>
            <p className="mt-1 text-xs text-slate-400">{usuario?.role === "admin" ? "Administrador" : "Usuario"}</p>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-200">Cambiar avatar</label>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={onSeleccionAvatar}
                className="block w-full text-sm text-slate-300 file:mr-3 file:rounded-xl file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-white/15"
              />
              <p className="mt-2 text-xs text-slate-400">Formatos permitidos: JPG, PNG, WEBP · Máximo {MAX_MB_AVATAR} MB.</p>
            </div>

            <button type="button" className="btn-secundario w-full" onClick={eliminarAvatar} disabled={subiendoAvatar || !usuario?.avatar_path}>
              Eliminar avatar
            </button>

            {subiendoAvatar && <p className="text-sm text-slate-300">Procesando avatar...</p>}
            {mensajeAvatar && <p className="text-sm text-emerald-300">{mensajeAvatar}</p>}
            {errorAvatar && <p className="text-sm text-red-300">{errorAvatar}</p>}
          </div>
        </section>

        <div className="space-y-4">
          <section className="card-glass p-4">
            <h3 className="text-base font-semibold text-white">Datos del perfil</h3>
            <p className="mt-1 text-sm text-slate-400">Actualiza nombre, nombre de usuario y correo con validaciones básicas para evitar errores.</p>

            <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={guardarPerfil}>
              <CampoTexto label="Nombre visible" name="name" value={formPerfil.name} onChange={onChangePerfil} maxLength={120} required />
              <CampoTexto label="Nombre de usuario" name="username" value={formPerfil.username} onChange={onChangePerfil} maxLength={30} placeholder="ej. jonathan.agudiez" />
              <CampoTexto label="Correo electrónico" name="email" type="email" value={formPerfil.email} onChange={onChangePerfil} maxLength={150} required className="md:col-span-2" />

              <div className="md:col-span-2 flex flex-wrap items-center gap-3">
                <button type="submit" className="btn-primario" disabled={guardandoPerfil}>
                  {guardandoPerfil ? "Guardando..." : "Guardar cambios"}
                </button>
                {mensajePerfil && <span className="text-sm text-emerald-300">{mensajePerfil}</span>}
                {errorPerfil && <span className="text-sm text-red-300">{errorPerfil}</span>}
              </div>
            </form>
          </section>

          <section className="card-glass p-4">
            <h3 className="text-base font-semibold text-white">Seguridad</h3>
            <p className="mt-1 text-sm text-slate-400">Cambia tu contraseña. Mínimo 8 caracteres y confirmación obligatoria.</p>

            <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={guardarPassword}>
              <CampoTexto label="Contraseña actual" name="password_actual" type="password" value={formPassword.password_actual} onChange={onChangePassword} required />
              <div className="hidden md:block" />
              <CampoTexto label="Nueva contraseña" name="password_nueva" type="password" value={formPassword.password_nueva} onChange={onChangePassword} minLength={8} maxLength={72} required />
              <CampoTexto label="Confirmar nueva contraseña" name="password_nueva_confirmation" type="password" value={formPassword.password_nueva_confirmation} onChange={onChangePassword} minLength={8} maxLength={72} required />

              <div className="md:col-span-2 flex flex-wrap items-center gap-3">
                <button type="submit" className="btn-primario" disabled={guardandoPassword}>
                  {guardandoPassword ? "Actualizando..." : "Cambiar contraseña"}
                </button>
                {mensajePassword && <span className="text-sm text-emerald-300">{mensajePassword}</span>}
                {errorPassword && <span className="text-sm text-red-300">{errorPassword}</span>}
              </div>
            </form>
          </section>

          <section className="card-glass p-4 border border-red-500/20">
            <h3 className="text-base font-semibold text-white">Zona peligrosa</h3>
            <p className="mt-1 text-sm text-slate-400">Puedes borrar tu cuenta para demostrar al profesor la autogestión completa del usuario.</p>

            <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
              <label>
                <span className="mb-1 block text-sm font-medium text-slate-200">Contraseña actual (confirmación)</span>
                <input
                  className="input-base"
                  type="password"
                  value={passwordEliminarCuenta}
                  onChange={(e) => setPasswordEliminarCuenta(e.target.value)}
                  placeholder="Escribe tu contraseña"
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 hover:bg-red-500/20"
                  onClick={() => setMostrarConfirmEliminarCuenta(true)}
                  disabled={eliminandoCuenta}
                >
                  {eliminandoCuenta ? "Eliminando..." : "Eliminar mi cuenta"}
                </button>
              </div>
            </div>

            {errorEliminarCuenta ? <p className="mt-2 text-sm text-red-300">{errorEliminarCuenta}</p> : null}
          </section>
        </div>
      </div>

      <ModalConfirmacion
        visible={mostrarConfirmEliminarCuenta}
        titulo="Eliminar cuenta"
        mensaje="Esta acción eliminará tu usuario y sus datos asociados. No se puede deshacer."
        textoConfirmar="Sí, eliminar"
        onCancelar={() => setMostrarConfirmEliminarCuenta(false)}
        onConfirmar={async () => {
          await confirmarEliminarCuenta();
          setMostrarConfirmEliminarCuenta(false);
        }}
      />
    </div>
  );
}

function CampoTexto({ label, className = "", ...props }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-sm font-medium text-slate-200">{label}</span>
      <input className="input-base" {...props} />
    </label>
  );
}
