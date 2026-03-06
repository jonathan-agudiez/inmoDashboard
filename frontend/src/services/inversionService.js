import { clienteHttp } from "./clienteHttp";

export const inversionService = {
  listar() {
    return clienteHttp.get("/api/inversiones");
  },
  detalle(id) {
    return clienteHttp.get(`/api/inversiones/${id}`);
  },
  crear(datos) {
    return clienteHttp.post("/api/inversiones", datos);
  },
  actualizar(id, datos) {
    return clienteHttp.put(`/api/inversiones/${id}`, datos);
  },
  eliminar(id) {
    return clienteHttp.delete(`/api/inversiones/${id}`);
  },
  listarSeguimientos(id) {
    return clienteHttp.get(`/api/inversiones/${id}/seguimientos`);
  },
  guardarSeguimiento(id, datos) {
    return clienteHttp.post(`/api/inversiones/${id}/seguimientos`, datos);
  },
};
