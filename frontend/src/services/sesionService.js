import { clienteHttp } from "./clienteHttp";

export const sesionService = {
    obtenerSesion() {
        return clienteHttp.get("/api/sesion");
    },

    async register(datos) {
        return clienteHttp.post("/api/register", datos);
    },

    async login(datos) {
        return clienteHttp.post("/api/login", datos);
    },

    async logout() {
        return clienteHttp.post("/api/logout", {});
    },

    async solicitarRecuperacion(email) {
        return clienteHttp.post("/api/forgot-password", { email });
    },

    async restablecerPassword(datos) {
        return clienteHttp.post("/api/reset-password", datos);
    },

    obtenerPerfil() {
        return clienteHttp.get("/api/perfil");
    },

    async actualizarPerfil(datos) {
        return clienteHttp.put("/api/perfil", datos);
    },

    async actualizarPassword(datos) {
        return clienteHttp.put("/api/perfil/password", datos);
    },

    async subirAvatar(file) {
        const formData = new FormData();
        formData.append("avatar", file);
        return clienteHttp.post("/api/perfil/avatar", formData);
    },

    async eliminarAvatar() {
        return clienteHttp.delete("/api/perfil/avatar");
    },

    async eliminarCuenta(datos) {
        return clienteHttp.delete("/api/perfil", datos);
    },
};