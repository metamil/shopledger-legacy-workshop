'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

test('Invoice HSN slab and GST breakdown match the billed calculation', function () {
  var items = [{ id: 1, name: 'Rice', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1 }];

  var billed = pricing.computeTotals(items, '');
  var invoiced = invoice.computeInvoiceFigures({ items: items, coupon: '' });

  assert.deepEqual(
    {
      gstPercent: invoiced.rows[0].gstPercent,
      lineTax: invoiced.rows[0].lineTax,
      tax: invoiced.tax,
      cgst: invoiced.cgst,
      sgst: invoiced.sgst,
      total: invoiced.total
    },
    {
      gstPercent: billed.lines[0].gstPercent,
      lineTax: billed.lines[0].tax,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total
    }
  );
});

test('Invoice flat coupon applies the discount before calculating HSN GST', function () {
  var items = [{ id: 1, name: 'Rice', hsn: '1006', price: 400, qty: 1 }];

  var billed = pricing.computeTotals(items, 'FLAT50');
  var invoiced = invoice.computeInvoiceFigures({ items: items, coupon: 'FLAT50' });

  assert.deepEqual(
    { discount: billed.discount, tax: billed.tax, total: billed.total },
    { discount: 50, tax: 17.5, total: 367.5 }
  );
  assert.deepEqual(
    { discount: invoiced.discount, tax: invoiced.tax, total: invoiced.total },
    { discount: 50, tax: 17.5, total: 367.5 }
  );
});

test('Invoice percent coupon honors its configured maximum discount', function () {
  var items = [{ id: 12, name: 'Concentrate', hsn: '2106', price: 2500, qty: 1 }];

  var billed = pricing.computeTotals(items, 'SAVE10');
  var invoiced = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });

  assert.deepEqual(
    { discount: billed.discount, tax: billed.tax, total: billed.total },
    { discount: 150, tax: 423, total: 2773 }
  );
  assert.deepEqual(
    { discount: invoiced.discount, tax: invoiced.tax, total: invoiced.total },
    { discount: 150, tax: 423, total: 2773 }
  );
});
