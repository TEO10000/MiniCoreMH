import { Meteor } from 'meteor/meteor';
import { Vendors } from './vendors';

Meteor.publish('vendors.all', function () {
  return Vendors.find();
});
