import { Router } from 'express';
import {
  createTask,
  completeTasks,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/taskController';

const router = Router();

router.get('/', getTasks);
router.post('/', createTask);
// The literal bulk path is registered before the ':id' routes, so it never
// depends on Express matching order.
router.post('/complete', completeTasks);
router.get('/:id', getTaskById);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
