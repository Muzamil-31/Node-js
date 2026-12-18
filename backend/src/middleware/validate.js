import { z } from 'zod';
import ErrorResponse from '../utils/errorResponse.js';

const name = z.string().trim().min(1).max(50);
const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z.string().min(6).refine(value => Buffer.byteLength(value) <= 72,
  'Password must be at most 72 bytes');
const role = z.enum(['admin', 'user']);
const account = { name, email, password };
const admin = { ...account, role: role.optional(), isActive: z.boolean().optional() };
const changes = fields => z.strictObject(fields).partial().refine(
  data => Object.keys(data).length > 0, 'Provide at least one field');

const fields = ['_id', 'name', 'email', 'role', 'avatar', 'isActive', 'lastLogin', 'createdAt', 'updatedAt'];
const fieldList = z.string().max(200).refine(value =>
  value.split(',').every(key => fields.includes(key.replace(/^-/, ''))), 'Invalid field list');

const numeric = z.union([z.number(), z.string().trim().min(1)]).pipe(z.coerce.number());
const student = {
  name, email,
  age: numeric.pipe(z.number().int().min(16).max(100)),
  course: z.string().trim().min(1),
  gpa: numeric.pipe(z.number().min(0).max(4)).nullable().optional()
};

const schemas = {
  student: z.strictObject(student),
  studentChanges: changes(student),
  register: z.strictObject(account),
  login: z.strictObject({ email, password }),
  details: changes({ name, email }),
  changePassword: z.strictObject({ currentPassword: password, newPassword: password }),
  forgot: z.strictObject({ email }),
  reset: z.strictObject({ password }),
  token: z.object({ resettoken: z.string().regex(/^[a-f0-9]{64}$/) }),
  create: z.strictObject(admin),
  update: changes(admin),
  id: z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i) }),
  list: z.strictObject({
    page: z.coerce.number().int().min(1).max(1000000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    select: fieldList.optional(), sort: fieldList.default('-createdAt'),
    name: name.optional(), email: email.optional(), role: role.optional(),
    isActive: z.enum(['true', 'false']).optional()
  })
};

export default (schema, source = 'body') => (req, res, next) => {
  const result = schemas[schema].safeParse(req[source]);
  if (!result.success) {
    const issue = result.error.issues[0];
    return next(new ErrorResponse([issue.path.join('.'), issue.message].filter(Boolean).join(' - '), 400));
  }
  if (source === 'query') req.filters = result.data;
  else if (source === 'body') req.body = result.data;
  next();
};
