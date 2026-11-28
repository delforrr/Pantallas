import { INITIAL_COMPROBANTES_VENTA } from './mockData';

let comprobantes = INITIAL_COMPROBANTES_VENTA.map(comprobante => ({ ...comprobante }));

export const obtenerComprobantesVenta = () => comprobantes;

export const guardarComprobantesVenta = lista => {
  comprobantes = lista.map(comprobante => ({ ...comprobante }));
};
