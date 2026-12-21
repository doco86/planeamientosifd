# Sistema de Planificaciones Educativas — DORA GIMÉNEZ

Aplicación privada para generar planes semestrales y modulares, guías de trabajo, material de apoyo para PPT y listados de indicadores.

## Incluye
- Interfaz Next.js responsive en español.
- Acceso privado con Supabase Auth (sin registro público).
- Lectura de PDF, DOCX y TXT en el navegador.
- Generación asistida por OpenAI con fechas calculadas según frecuencia.
- Exportación de planeamiento PDF, guía Word, material PDF y lista TXT.
- Los 10 indicadores de contingencia del modelo institucional se incorporan en los planes semestrales.
- Logo DORA y PDF institucional de referencia incluidos en `public/assets`.

## Requisitos
- Node.js 20.9 o superior.
- Proyecto Supabase gratuito.
- Proyecto OpenAI API con facturación habilitada.
- Cuenta Vercel para publicación.

## Instalación local
```bash
npm install
cp .env.example .env.local
npm run dev
```
Completa `.env.local` con:
- `OPENAI_API_KEY`: clave secreta de OpenAI API.
- `OPENAI_MODEL`: modelo disponible en tu proyecto (por defecto `gpt-4.1-mini`).
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

No uses prefijo `NEXT_PUBLIC_` para la clave de OpenAI.

## Configurar Supabase
1. Crea un proyecto en https://supabase.com.
2. En Authentication > Providers, deja habilitado Email.
3. Desactiva el registro público (Allow new users to sign up).
4. Crea tu usuario administrador desde Authentication > Users > Add user.
5. Ejecuta `supabase-schema.sql` en SQL Editor.
6. Copia Project URL y anon/public key a `.env.local`.
7. Para que el usuario pueda iniciar sesión, crea una cuenta con contraseña segura y confirma el correo si la configuración lo requiere.

## Publicar en Vercel
1. Sube esta carpeta a un repositorio privado de GitHub.
2. Importa el repositorio desde https://vercel.com/new.
3. Añade las cuatro variables de entorno del `.env.example` en Project Settings > Environment Variables.
4. Despliega.
5. Comprueba login, generación y exportaciones.

## Importante sobre el modelo institucional
El PDF de referencia está incluido como `public/assets/modelo-planeamiento-semestral.pdf`. El logo DORA se utiliza en el encabezado. La exportación PDF incluida es una primera maquetación programática: requiere validación visual y ajuste fino frente al original, especialmente por la complejidad de las tablas y los tres logos del encabezado. Para una reproducción 1:1 deben incorporarse también los logos oficiales MEC y Gobierno del Paraguay en archivos de buena resolución.

## Limitaciones de esta primera versión
- El planeamiento se genera como borrador asistido por IA y debe revisarse antes de su uso institucional.
- La extracción de PDF depende de que el documento tenga texto seleccionable; los PDF escaneados requieren OCR.
- La exportación PDF usa una plantilla inicial y no reproduce todavía pixel por pixel el modelo.
- El historial guarda el contenido JSON en Supabase; la gestión de archivos fuente y recuperación de anexos desde historial puede ampliarse en la siguiente iteración.
- El cálculo de sesiones considera los días semanales elegidos. Para modular, las sesiones asincrónicas se capturan pero todavía deben incorporarse al calendario definitivo como una regla configurable.
- En la primera versión, cada fecha se asigna a una sesión; no se deducen feriados ni recesos institucionales.

## Seguridad
- La clave OpenAI se usa únicamente en el servidor.
- Supabase Auth protege las páginas.
- Row Level Security limita los registros al usuario autenticado.
- No publiques el archivo `.env.local`.
