'use strict';

const {encode} = require('uqr');

function makeQr(info) {
    const pin = Number(info.pincode.replace(/-/g, ''));
    const payload = pin + 2 ** 28 + info.category * 2 ** 31;
    const uri = 'X-HM://' + payload.toString(36).toUpperCase().padStart(9, '0') + info.setupID;
    const {data, size} = encode(uri, {ecc: 'M', border: 4});
    let modules = '';
    for (const [row, columns] of data.entries()) {
        for (const [column, dark] of columns.entries()) {
            if (dark) modules += '<rect x="' + column + '" y="' + row + '" width="1" height="1"/>';
        }
    }
    return '<svg role="img" aria-label="HomeKit pairing QR code" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
        size + ' ' + size + '" width="300" height="300" shape-rendering="crispEdges">' +
        '<rect width="100%" height="100%" fill="white"/><g fill="black">' + modules + '</g></svg>';
}

module.exports = {makeQr};
