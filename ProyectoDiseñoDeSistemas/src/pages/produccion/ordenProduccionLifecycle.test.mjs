import test from 'node:test';
import assert from 'node:assert/strict';
import { cambiarEstadoProduccion, confirmarDocumentosProduccion, fechaActualProduccion } from './ordenProduccionLifecycle.js';

test('iniciar y finalizar registran sus fechas sin anticipar el fin', () => {
  const orden = { estado: 'Planificada', fechaInicio: null, fechaFin: null, items: [{ cantidadPlanificada: 12, cantidadProducida: 0 }] };
  const iniciada = cambiarEstadoProduccion(orden, 'En Proceso', '2026-11-28');
  assert.equal(iniciada.fechaInicio, '2026-11-28');
  assert.equal(iniciada.fechaFin, null);
  assert.equal(orden.fechaInicio, null);
  assert.equal(iniciada.items[0].cantidadProducida, 0);
  const finalizada = cambiarEstadoProduccion(iniciada, 'Finalizada', '2026-11-29');
  assert.equal(finalizada.fechaInicio, '2026-11-28');
  assert.equal(finalizada.fechaFin, '2026-11-29');
  assert.equal(finalizada.items[0].cantidadProducida, 12);
  assert.equal(finalizada.detallesOrdenProduccion[0].cantidadProducida, 12);
  assert.equal(cambiarEstadoProduccion(finalizada, 'Finalizada', '2026-11-30'), finalizada);
});

test('cancelar no crea fechas y una orden planificada no se puede finalizar directamente', () => {
  const orden = { estado: 'Planificada', fechaInicio: null, fechaFin: null };
  assert.equal(cambiarEstadoProduccion(orden, 'Finalizada'), orden);
  const cancelada = cambiarEstadoProduccion(orden, 'Cancelada');
  assert.equal(cancelada.fechaInicio, null);
  assert.equal(cancelada.fechaFin, null);
});

test('las fechas usan el dia local de Argentina cerca de medianoche UTC', () => {
  assert.equal(fechaActualProduccion(new Date('2026-11-29T01:30:00Z')), '2026-11-28');
});

test('confirmar guarda orden y nota vinculadas juntas y evita duplicados', () => {
  const inicial = { ordenes: [], notasPedido: [] };
  const nota = { idNotaPedidoMP: 6, idOrdenProduccion: 6, numeroNP: 'NP-2026-006', detalles: [] };
  const orden = { id: 'OP-2026-006', idOrdenProduccion: 6, notaPedidoMateriaPrima: nota };
  assert.deepEqual(inicial, { ordenes: [], notasPedido: [] });
  const confirmado = confirmarDocumentosProduccion(inicial, orden);
  assert.equal(confirmado.ordenes[0], orden);
  assert.equal(confirmado.notasPedido[0], nota);
  const repetido = confirmarDocumentosProduccion(confirmado, orden);
  assert.equal(repetido.ordenes.length, 1);
  assert.equal(repetido.notasPedido.length, 1);
  const corregida = { ...orden, notaPedidoMateriaPrima: { ...nota, detalles: [{ cantidad: 12 }] } };
  const actualizado = confirmarDocumentosProduccion(confirmado, corregida);
  assert.deepEqual(actualizado.notasPedido[0].detalles, [{ cantidad: 12 }]);
  assert.equal(inicial.ordenes.length, 0);
  assert.throws(() => confirmarDocumentosProduccion(inicial, { ...orden, idOrdenProduccion: 7 }));
});
