import { NextResponse } from 'next/server';
import { AppError, type ErrorCode, type ErrorDetail } from './errors';

/**
 * Every response leaves through one of these two functions, so the success and
 * error shapes are identical across every endpoint.
 */

export interface ErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    details: ErrorDetail[];
  };
}

function withRequestId(headers: Headers, requestId: string): Headers {
  headers.set('x-request-id', requestId);
  return headers;
}

export function newRequestId(): string {
  return `req_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`;
}

export function ok<T>(body: T, init?: { status?: number; requestId?: string }): NextResponse<T> {
  const requestId = init?.requestId ?? newRequestId();
  return NextResponse.json(body, {
    status: init?.status ?? 200,
    headers: withRequestId(new Headers(), requestId),
  });
}

export function fail(
  code: ErrorCode,
  message: string,
  details: ErrorDetail[] = [],
  requestId?: string,
): NextResponse<ErrorBody> {
  const error = new AppError(code, message, details);
  return NextResponse.json<ErrorBody>(
    { error: { code, message, details } },
    {
      status: error.status,
      headers: withRequestId(new Headers(), requestId ?? newRequestId()),
    },
  );
}

/**
 * Maps a thrown value onto the error envelope. Unrecognised errors become a
 * generic 500 — internal messages are logged, never returned.
 */
export function failFrom(err: unknown, requestId?: string): NextResponse<ErrorBody> {
  if (err instanceof AppError) {
    return fail(err.code, err.message, err.details, requestId);
  }

  console.error('[platformguard] unhandled error', err);
  return fail('INTERNAL_ERROR', 'An unexpected error occurred.', [], requestId);
}
