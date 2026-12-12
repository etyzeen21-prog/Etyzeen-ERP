const crypto = require('crypto');

const timingSafeEqual = (a, b) => {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const verify = ({ signature, payload, secret }) => {
  if (!secret) return false;
  if (!signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeEqual(expected, signature);
};

const sign = ({ payload, secret }) => {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
};

module.exports = { verify, sign };