import { onRequestPost } from '../functions/api/evaluate-interview';
import { toVercelPostHandler } from './_adapter';

export const POST = toVercelPostHandler(onRequestPost);
