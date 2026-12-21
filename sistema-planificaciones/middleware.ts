import { NextResponse, type NextRequest } from "next/server";

// Acceso público: la aplicación abre directamente sin solicitar credenciales.
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|assets).*)"]
};
