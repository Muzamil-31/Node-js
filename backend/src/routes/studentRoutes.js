import { Router } from 'express';
import * as students from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/auth.js';
import validate from '../middleware/validate.js';

const router = Router();
router.use(protect);
router.get('/', students.getAllStudents);
router.get('/:id', validate('id', 'params'), students.getStudentById);

router.use(authorize('admin'));
router.post('/', validate('student'), students.createStudent);
router.put('/:id', validate('id', 'params'), validate('studentChanges'), students.updateStudent);
router.delete('/:id', validate('id', 'params'), students.deleteStudent);

export default router;
