import { INITIAL_PEDIDOS } from './mockData';

let pedidos = INITIAL_PEDIDOS.map(pedido => ({ ...pedido, items: pedido.items.map(item => ({ ...item })) }));

export const obtenerPedidos = () => pedidos;

export const guardarPedidos = lista => {
  pedidos = lista.map(pedido => ({ ...pedido }));
};
