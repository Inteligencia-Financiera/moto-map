# Puesta en marcha: lo que tienes que hacer tú

Son cuatro bloques y se hacen una sola vez. Ninguno cuesta dinero.
Lo que hay que copiar y pegar va entre `comillas`.

> ⚠️ Nunca pegues en el chat ni en el repositorio los **tokens** de los pasos 2 y 3: van solo en los "secrets" de GitHub.
> El **Client ID** de Google (paso 4) sí me lo puedes pasar: no es secreto.

---

## 1. Activar GitHub Pages (1 minuto)

1. Abre https://github.com/Inteligencia-Financiera/moto-map/settings/pages
2. En **Build and deployment → Source**, elige **GitHub Actions**.

No hay que guardar nada más. La web quedará en https://inteligencia-financiera.github.io/moto-map/

---

## 2. Cloudflare (5 minutos)

### 2.1 Subdominio de Workers
1. Entra en https://dash.cloudflare.com → menú izquierdo **Compute (Workers) → Workers & Pages**.
2. Si es la primera vez, te pedirá elegir un subdominio `algo.workers.dev`. Elige el que quieras.

### 2.2 Account ID
En esa misma página de Workers & Pages, a la derecha, aparece **Account ID**. Cópialo.

### 2.3 Token de API
1. Arriba a la derecha: icono de usuario → **My Profile → API Tokens → Create Token**.
2. Plantilla **"Edit Cloudflare Workers"** → **Use template**.
3. En **Account Resources**: *Include* → tu cuenta.
4. En **Zone Resources**: *Include* → **All zones**.
5. **Continue to summary → Create Token** → copia el token. Solo se muestra una vez.

### 2.4 Guardarlos en GitHub
1. Abre https://github.com/Inteligencia-Financiera/moto-map/settings/secrets/actions
2. **New repository secret**:
   - Name: `CLOUDFLARE_ACCOUNT_ID` → Secret: el Account ID.
   - Name: `CLOUDFLARE_API_TOKEN` → Secret: el token.

---

## 3. Token de GitHub para los mapas bajo demanda (3 minutos)

Sirve para que el Worker de Cloudflare pueda pedir a GitHub que fabrique un mapa.

1. Abre https://github.com/settings/personal-access-tokens/new
2. **Token name**: `moto-map-dispatch`. **Expiration**: 1 año. Habrá que renovarlo.
3. **Resource owner**: `Inteligencia-Financiera`.
4. **Repository access → Only select repositories** → `moto-map`.
5. **Permissions → Repository permissions → Actions**: **Read and write**. No hace falta nada más.
6. **Generate token** → cópialo.
7. Guárdalo en https://github.com/Inteligencia-Financiera/moto-map/settings/secrets/actions
   con el nombre `GH_DISPATCH_TOKEN`.

---

## 4. Google Cloud (10 minutos)

1. Entra en https://console.cloud.google.com → selector de proyectos (arriba) → **New project** → nombre `Moto Map` → **Create**. Asegúrate de que queda seleccionado.
2. **APIs & Services → Library**:
   - busca **Google Drive API** → **Enable**;
   - busca **Google Sheets API** → **Enable**.
3. **APIs & Services → OAuth consent screen** (Google Auth Platform) → **Get started**:
   - App name: `Moto Map`. User support email: tu Gmail.
   - Audience: **External**.
   - Contact information: tu Gmail → acepta → **Create**.
4. **Audience → Publish app → Confirm**: el estado pasa a **In production** y cualquier cuenta de Google puede entrar, sin apuntar a nadie. No subas logo, porque obligaría a que Google verifique la marca.
5. **Data Access → Add or remove scopes**:
   - busca `drive.file`;
   - marca `.../auth/drive.file`;
   - **Update → Save**.
6. **Clients → Create client**:
   - Application type: **Web application**. Name: `Moto Map web`.
   - **Authorized JavaScript origins → Add URI**: `https://inteligencia-financiera.github.io`
   - **Create** → copia el **Client ID**, que termina en `.apps.googleusercontent.com`, y **pásamelo por el chat**.

---

## Cuando termines

Dime "hecho" y pásame el Client ID de Google. Yo:
1. despliego el Worker de Cloudflare y compruebo que funciona;
2. configuro la página de pruebas con el Worker y el Client ID;
3. te paso el enlace para hacer las pruebas en tu iPhone.
