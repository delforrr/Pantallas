import { INITIAL_CLIENTES } from './mockData';

let clientes = INITIAL_CLIENTES.map(cliente => ({ ...cliente }));

export const obtenerClientes = () => clientes;

export const guardarClientes = lista => {
  clientes = lista.map(cliente => ({ ...cliente }));
};

// ClientesScreen guarda localidad/calle como ids normalizados; los documentos de venta necesitan los nombres.
export const clienteParaDocumentos = cliente => {
  const decodificar = valor => {
    try {
      const partes = JSON.parse(valor);
      return Array.isArray(partes) ? partes : [];
    } catch {
      return [];
    }
  };
  const domicilio = decodificar(cliente.localidad);
  const calle = decodificar(cliente.calle);
  return {
    ...cliente,
    provincia: domicilio[0] ?? cliente.provincia ?? '',
    localidad: domicilio[1] ?? cliente.localidad ?? '',
    calle: calle[2] ?? cliente.calle ?? '',
  };
};
