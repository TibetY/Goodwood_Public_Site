// Issues a one-time signed URL so the browser can upload a photo straight to
// Supabase Storage.
//
// Uploads used to be sent through a function as base64 JSON, but Netlify caps
// function request bodies at ~6 MB and base64 adds a third, so any photo over
// roughly 4.5 MB failed. With a signed URL the file never passes through
// Netlify; this function only checks the caller and the destination path.

import type { Handler, HandlerEvent } from '@netlify/functions';
import { requireUser } from '../shared/auth';
import { getServiceClient } from '../shared/supabase';
import { badRequest, json, methodNotAllowed, ok, parseBody, serverError } from '../shared/http';
import { validatePhotoUpload, type PhotoUploadRequest } from '../shared/photos';

const BUCKET = 'photos';

export const handler: Handler = async (event: HandlerEvent) => {
  if (event.httpMethod !== 'POST') return methodNotAllowed();

  const auth = await requireUser(event);
  if (!auth.ok) return json(auth.statusCode, { error: auth.error });

  const body = parseBody<PhotoUploadRequest>(event.body);
  if (!body) return badRequest('Invalid JSON body');

  const problem = validatePhotoUpload(body);
  if (problem) return badRequest(problem);

  const folderPath = (body.folderPath || '').replace(/\/+$/, '');
  const storagePath = folderPath ? `${folderPath}/${body.fileName}` : body.fileName!;

  try {
    const { data, error } = await getServiceClient()
      .storage.from(BUCKET)
      .createSignedUploadUrl(storagePath, { upsert: false });

    if (error || !data) {
      console.error('create-photo-upload-url: failed to sign', error);
      return serverError(error?.message || 'Could not create upload URL');
    }

    return ok({ path: data.path, token: data.token });
  } catch (err) {
    console.error('create-photo-upload-url:', err);
    return serverError();
  }
};
