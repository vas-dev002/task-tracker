import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  completeTasks,
  deleteTask,
} from '../controllers/taskController';

const router = Router();

// Literal paths first, so they never depend on how `/:id` matches.
router.post('/', createTask);
router.post('/complete', completeTasks);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
