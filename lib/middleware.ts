import { NextRequest, NextResponse } from 'next/server'
import { getAuthToken, getUserFromToken } from './auth'

export interface AuthenticatedRequest extends NextRequest {
  user?: {
    id: string
    email: string
    name: string
    role: string
  }
}

export async function withAuth(
  request: NextRequest,
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
) {
  const token = getAuthToken(request)

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const user = await getUserFromToken(token)

  if (!user) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  const authReq = request as AuthenticatedRequest
  authReq.user = user

  return handler(authReq)
}

export async function withRole(
  request: AuthenticatedRequest,
  allowedRoles: string[],
  handler: (req: AuthenticatedRequest) => Promise<NextResponse>
) {
  if (!request.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!allowedRoles.includes(request.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return handler(request)
}
