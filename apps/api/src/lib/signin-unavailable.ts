// apps/api/src/lib/signin-unavailable.ts - The answer when Cognito can't be asked whether a sign-in still stands.

import { HTTPException } from "hono/http-exception";

/** Not the same as Cognito saying a sign-in has ended: the request is answered 503 (the app answers an HTTPException as it is),
 * and the error line is one the logged-errors alarm counts */
export class SignInUnavailable extends HTTPException {
  constructor(readonly reason: string) {
    super(503, { cause: "signin_unavailable", res: Response.json({ error: "signin_unavailable", message: "Sign-in is having trouble on our side. Nothing was lost. Try again in a minute." }, { status: 503, headers: { "retry-after": "30" } }) });
    console.error(JSON.stringify({ level: "error", message: "sign-in unavailable", reason }));
  }
}
