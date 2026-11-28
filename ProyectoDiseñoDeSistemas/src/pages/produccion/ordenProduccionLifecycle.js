export const fechaActualProduccion = (ahora = new Date()) => ahora.toLocaleDateString('en-CA', {
  timeZone: 'America/Argentina/Buenos_Aires',
});

export function cambiarEstadoProduccion(orden, nuevoEstado, fecha = fechaActualProduccion()) {
  const permitidos = { Planificada: ['En Proceso', 'Cancelada'], 'En Proceso': ['Finalizada'] };
  if (!permitidos[orden.estado]?.includes(nuevoEstado)) return orden;
  const actualizada = { ...orden, estado: nuevoEstado };
  if (nuevoEstado === 'En Proceso') {
    actualizada.fechaInicio = fecha;
    actualizada.fechaFin = null;
  }
  if (nuevoEstado === 'Finalizada') {
    actualizada.fechaFin = fecha;
    const items = (orden.items || []).map(item => ({
      ...item, cantidadProducida: item.cantidadPlanificada || item.cantidadKilos,
    }));
    actualizada.items = items;
    actualizada.detallesOrdenProduccion = items;
  }
  return actualizada;
}

export function confirmarDocumentosProduccion(estado, orden) {
  const nota = orden.notaPedidoMateriaPrima;
  if (!nota || nota.idOrdenProduccion !== orden.idOrdenProduccion) throw new Error('La nota de pedido debe corresponder a la orden.');
  const actualizar = (lista, documento, clave) => lista.some(item => item[clave] === documento[clave])
    ? lista.map(item => item[clave] === documento[clave] ? documento : item)
    : [documento, ...lista];
  return {
    ...estado,
    ordenes: actualizar(estado.ordenes, orden, 'id'),
    notasPedido: actualizar(estado.notasPedido, nota, 'idNotaPedidoMP'),
  };
}
