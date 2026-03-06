import { clienteHttp } from "./clienteHttp";

export const adminUsuariosService = {
  listar(q = "") {
    const sufijo = q ? `?q=${encodeURIComponent(q)}` : "";
    return clienteHttp.get(`/api/admin/usuarios${sufijo}`);
  },
  crear(datos) {
    return clienteHttp.post("/api/admin/usuarios", datos);
  },
  actualizar(id, datos) {
    return clienteHttp.put(`/api/admin/usuarios/${id}`, datos);
  },
  eliminar(id) {
    return clienteHttp.delete(`/api/admin/usuarios/${id}`);
  },
};
