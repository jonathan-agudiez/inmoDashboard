import { clienteHttp } from "./clienteHttp";

export const dashboardService = {
  resumen() {
    return clienteHttp.get("/api/dashboard/resumen");
  },
};
