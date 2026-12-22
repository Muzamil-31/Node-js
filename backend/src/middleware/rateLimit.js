import { isIPv6, SocketAddress } from 'node:net';
import { errorResponse } from '../utils/apiResponse.js';

function network(req) {
  if (!isIPv6(req.ip)) return req.ip;
  const address = new SocketAddress({ address: req.ip, family: 'ipv6' }).address;
  if (address.startsWith('::ffff:') && address.includes('.')) return address.slice(7);
  // Group temporary IPv6 addresses on the same /64.
  const [left, right] = address.split('::');
  const head = left ? left.split(':') : [];
  const tail = right ? right.split(':') : [];
  return [...head, ...Array(8 - head.length - tail.length).fill('0'), ...tail].slice(0, 4).join(':');
}

export function limit(max, minutes, action, key = network, refundSuccess = false) {
  const buckets = new Map();
  return (req, res, next) => {
    const now = Date.now();
    // Fixed windows expire in insertion order. No timers or idle workers.
    for (const [id, bucket] of buckets) {
      if (bucket.until > now) break;
      buckets.delete(id);
    }
    const id = key(req);
    let bucket = buckets.get(id);
    if (!bucket && buckets.size < 20000) {
      bucket = { count: 0, until: now + minutes * 60000 };
      buckets.set(id, bucket);
    }
    if (!bucket || bucket.count >= max) {
      const until = bucket?.until ?? buckets.values().next().value.until;
      res.set('Retry-After', String(Math.ceil((until - now) / 1000)));
      return errorResponse(res, 429, 'Too many ' + action + '. Please try again later.');
    }
    bucket.count++;
    if (refundSuccess) res.once('finish', () => {
      if (res.statusCode < 400) bucket.count--;
    });
    next();
  };
}

const general = limit(600, 1, 'API requests');
export function apiLimit(req, res, next) {
  if (req.method === 'POST' && /^\/auth\/refresh\/?$/i.test(req.path)) return next();
  return general(req, res, next);
}
