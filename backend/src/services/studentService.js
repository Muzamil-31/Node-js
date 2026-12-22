import Student from '../models/Student.js';
import ErrorResponse from '../utils/errorResponse.js';

async function requireStudent(query) {
  const student = await query;
  if (!student) throw new ErrorResponse('Student not found', 404);
  return student;
}

export const getAllStudents = () => Student.find();
export const getStudentById = id => requireStudent(Student.findById(id));
export const createStudent = data => Student.create(data);
export const updateStudent = (id, data) => requireStudent(
  Student.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true })
);
export const deleteStudent = id => requireStudent(Student.findByIdAndDelete(id));
