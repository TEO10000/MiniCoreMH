import { Meteor } from 'meteor/meteor';
import { Sales } from './sales';

Meteor.publish('sales.all', function () {
  return Sales.find();
});

Meteor.publish('sales.byRange', function ({ vendorId, desde, hasta } = {}) {
  const q = {};
  if (vendorId) q.vendorId = vendorId;
  if (desde || hasta) {
    q.fecha = {};
    if (desde) q.fecha.$gte = desde;
    if (hasta) q.fecha.$lte = hasta;
  }
  return Sales.find(q);
});
