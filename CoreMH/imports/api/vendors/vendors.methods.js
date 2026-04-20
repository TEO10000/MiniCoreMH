import { Meteor } from 'meteor/meteor';
import { Vendors } from './vendors';

Meteor.methods({
  async 'vendors.insert'({ nombre, email, tel, zona }) {
    if (!nombre?.trim()) throw new Meteor.Error('El nombre es requerido');

    return Vendors.insertAsync({
      nombre: nombre.trim(),
      email:  email?.trim(),
      tel:    tel?.trim(),
      zona:   zona?.trim(),
      creadoEn: new Date(),
    });
  },

  async 'vendors.remove'(vendorId) {
    if (!vendorId) throw new Meteor.Error('El ID del vendedor es requerido');
    return Vendors.removeAsync(vendorId);
  },
});
