import { Meteor } from 'meteor/meteor';
import '../imports/api/vendors/vendors.publications';
import '../imports/api/vendors/vendors.methods';
import '../imports/api/sales/sales.publications';
import '../imports/api/sales/sales.methods';

Meteor.startup(() => {
  console.log('MiniCoreMH server running');
});