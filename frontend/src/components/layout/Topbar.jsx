import { Link } from "react-router-dom";
import { useSesion } from "../../hooks/useSesion";

function IconoSalir() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-7 w-7 translate-x-[0.5px]">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 4.75H7.75A1.75 1.75 0 0 0 6 6.5v11A1.75 1.75 0 0 0 7.75 19.25H9"/>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 8.75 17.25 12 13 15.25"/>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 12h7"/>
        </svg>
    );
}

function inicialesUsuario(usuario) {
    const nombre = usuario?.name || usuario?.username || "U";
    return (
        nombre
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase())
            .join("") || "U"
    );
}

export function Topbar() {
    const { usuario, logout } = useSesion();

    return (
        <div className="card-glass mb-4 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
                <h1 className="text-lg font-semibold text-white">Panel de inversiones</h1>
                <p className="text-sm text-slate-400">Seguimiento y análisis inmobiliario</p>
            </div>

            <div className="flex items-center gap-3">
                <Link
                    to="/perfil"
                    className="group flex h-12 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-3 transition hover:bg-white/10"
                    title="Ir a mi perfil"
                >
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-slate-800 text-xs font-semibold text-white">
                        {usuario?.avatar_path ? (
                            <img
                                src={usuario.avatar_path}
                                alt="Avatar"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span>{inicialesUsuario(usuario)}</span>
                        )}
                    </div>

                    <div className="text-left text-sm leading-tight">
                        <p className="text-white transition group-hover:text-teal-300">{usuario?.username || usuario?.name}</p>
                        <p className="text-slate-400">{usuario?.role === "admin" ? "Administrador" : "Usuario"}</p>
                    </div>
                </Link>

                <button
                    type="button"
                    className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10 hover:text-white"
                    onClick={logout}
                    title="Salir"
                    aria-label="Salir"
                >
                    <IconoSalir />
                </button>
            </div>
        </div>
    );
}