import * as studentService from '../services/studentService.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';

export const getAllStudents = asyncHandler(async (req, res) => {
  const students = await studentService.getAllStudents();
  return successResponse(res, students, 'Students retrieved successfully');
});

export const getStudentById = asyncHandler(async (req, res) => {
  const student = await studentService.getStudentById(req.params.id);
  return successResponse(res, student, 'Student retrieved successfully');
});

export const createStudent = asyncHandler(async (req, res) => {
  const student = await studentService.createStudent(req.body);
  return successResponse(res, student, 'Student created successfully', 201);
});

export const updateStudent = asyncHandler(async (req, res) => {
  const student = await studentService.updateStudent(req.params.id, req.body);
  return successResponse(res, student, 'Student updated successfully');
});

export const deleteStudent = asyncHandler(async (req, res) => {
  await studentService.deleteStudent(req.params.id);
  res.sendStatus(204);
});
