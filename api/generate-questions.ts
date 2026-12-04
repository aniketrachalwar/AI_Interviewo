import { onRequestPost } from '../functions/api/generate-questions';
import { toVercelPostHandler } from './_adapter';

export const POST = toVercelPostHandler(onRequestPost);
