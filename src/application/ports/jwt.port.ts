export const JWT_PORT = Symbol('JWT_PORT');
export interface JwtPort {
  sign(payload: Record<string, unknown>, options?: { expiresIn?: string | number }): Promise<string>;
}


