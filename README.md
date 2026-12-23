# Las aventuras de Panda

Juego de plataformas hecho con [Phaser](https://phaser.io), TypeScript y Vite.

**Jugar:** https://las-aventuras-de-panda.vercel.app

## Compilar

Requiere Node.js 22.12 o más nuevo.

```sh
npm install
npm run dev     # servidor de desarrollo; la URL aparece en la terminal
npm test        # tests
npm run build   # chequea tipos y genera el sitio en dist/
```

La tabla de posiciones usa Vercel Blob. Para que funcione en `npm run dev`, poné
`BLOB_READ_WRITE_TOKEN=...` en un archivo `.env.local` en la raíz del repo.
El resto del juego anda sin eso.
