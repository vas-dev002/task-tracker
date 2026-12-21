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

router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.post('/complete', completeTasks);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
