// Before the end screen, when the Atunes and the Tiempo can make the Tabla de tiempos: asks for the name and saves it.
import Phaser from 'phaser';
import { pixelText } from '../art/text';
import { WIDTH } from '../level';
import { formatTiempo, type Rules } from '../rules';
import { entra, limpiarNombre, NOMBRE_MAX, nombreValido } from '../tabla';
import './nombre.css';

const RECORDADO = 'panda-nombre';
const SIN_TABLA = 'La tabla de tiempos no está disponible';

export class NombreScene extends Phaser.Scene {
  // Also what scripts/playtest.js calls to get past without saving.
  saltear!: () => void;

  constructor() {
    super('nombre');
  }

  create({ rules }: { rules: Rules }) {
    this.cameras.main.setBackgroundColor(0x1d2b36);
    const status = pixelText(this, WIDTH / 2, 270, 'Buscando la tabla...', 2);
    let closed = false;
    let form: HTMLFormElement | undefined;
    // While the form is open the game hears no key: typing an M or a space only types it.
    const mute = (event: KeyboardEvent) => {
      event.stopPropagation();
      if (event.type === 'keydown' && event.key === 'Escape') this.saltear();
    };
    const close = () => {
      closed = true;
      form?.remove();
      window.removeEventListener('keydown', mute, true);
      window.removeEventListener('keyup', mute, true);
    };
    this.events.once('shutdown', close);
    const end = (data: object = {}) => {
      if (closed) return;
      close();
      this.scene.start('end', { rules, ...data });
    };
    this.saltear = () => end();

    const ask = () => {
      status.destroy();
      form = document.createElement('form');
      form.className = 'nombre';
      form.innerHTML = `<label for="nombre">¡Entraste en la tabla con ${formatTiempo(rules.tiempoMs)}! Tu nombre:</label>
        <input id="nombre" maxlength="${NOMBRE_MAX}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
        <div><button>Guardar</button><button type="button">Saltear</button></div>
        <p role="alert"></p>`;
      const input = form.querySelector('input')!;
      const [save, skip] = form.querySelectorAll('button');
      const message = form.querySelector('p')!;
      input.value = limpiarNombre(remembered());
      const clean = () => {
        const limpio = limpiarNombre(input.value);
        if (limpio !== input.value) input.value = limpio;
      };
      // Not while composing: it would eat the dead key of an accent.
      input.addEventListener('input', (event) => (event as InputEvent).isComposing || clean());
      input.addEventListener('compositionend', clean);
      skip.addEventListener('click', () => end());
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        clean();
        const nombre = input.value.trim();
        if (!nombreValido(nombre)) {
          message.textContent = 'Escribí un nombre';
          return input.focus();
        }
        remember(nombre);
        save.disabled = skip.disabled = true;
        message.textContent = 'Guardando...';
        try {
          const { tabla, puesto } = await api('', {
            method: 'POST',
            body: JSON.stringify({ nivel: rules.levelIndex, nombre, tiempoMs: rules.tiempoMs, atunes: rules.atunes }),
          });
          end({ tabla, puesto });
        } catch {
          save.disabled = skip.disabled = false;
          message.textContent = 'No se pudo guardar';
          save.textContent = 'Reintentar';
          skip.textContent = 'Seguir';
        }
      });
      document.body.append(form);
      window.addEventListener('keydown', mute, true);
      window.addEventListener('keyup', mute, true);
      // On a phone the keyboard opens with a tap on the field.
      input.focus();
    };

    api(`?nivel=${rules.levelIndex}`).then(
      ({ tabla }) => {
        if (closed) return;
        if (entra(tabla, rules.tiempoMs)) ask();
        else end();
      },
      () => end({ aviso: SIN_TABLA }),
    );
  }
}

async function api(query: string, init?: RequestInit) {
  const response = await fetch(`/api/tabla${query}`, { ...init, signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`tabla: ${response.status}`);
  return response.json();
}

// The browser may refuse its storage (private mode): then the name is just not remembered.
function remembered() {
  try {
    return localStorage.getItem(RECORDADO) ?? '';
  } catch {
    return '';
  }
}

function remember(nombre: string) {
  try {
    localStorage.setItem(RECORDADO, nombre);
  } catch {}
}
