import { Meteor } from 'meteor/meteor';
import { Sales } from './sales';

Meteor.methods({
  async 'sales.insert'({ vendorId, fecha, producto, monto, comision }) {
    if (!vendorId) throw new Meteor.Error('El vendedor es requerido');
    if (!fecha)    throw new Meteor.Error('La fecha es requerida');
    if (!monto || monto <= 0) throw new Meteor.Error('El monto debe ser mayor a 0');

    const ganancia = monto * comision / 100;
    return Sales.insertAsync({
      vendorId,
      fecha,
      producto: producto?.trim(),
      monto,
      comision,
      ganancia,
      creadoEn: new Date(),
    });
  },

  async 'sales.remove'(saleId) {
    if (!saleId) throw new Meteor.Error('El ID es requerido');
    return Sales.removeAsync(saleId);
  },
});
