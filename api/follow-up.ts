import { onRequestPost } from '../functions/api/follow-up';
import { toVercelPostHandler } from './_adapter';

export const POST = toVercelPostHandler(onRequestPost);
