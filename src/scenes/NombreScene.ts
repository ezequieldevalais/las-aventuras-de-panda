// Before the end screen, when the jugada can make its table (of tiempos or of Supervivencia): asks for the name and saves it.
import Phaser from 'phaser';
import { pixelText } from '../art/text';
import { WIDTH } from '../level';
import { formatTiempo, type Rules } from '../rules';
import { entra, limpiarNombre, NOMBRE_MAX, nombreValido } from '../tabla';
import { api, SIN_TABLA } from './tablaView';
import './nombre.css';

const RECORDADO = 'panda-nombre';

export class NombreScene extends Phaser.Scene {
  // Also what scripts/playtest.js calls to get past without saving.
  saltear!: () => void;

  constructor() {
    super('nombre');
  }

  create({ rules }: { rules: Rules }) {
    this.cameras.main.setBackgroundColor(0x1d2b36);
    const { pantalla, tiempoMs } = rules;
    const nivel = pantalla ? 'supervivencia' : rules.levelIndex;
    const final = pantalla ? 'final' : 'end';
    const status = pixelText(this, WIDTH / 2, 270, 'Buscando la tabla...', 2);
    let closed = false;
    let form: HTMLFormElement | undefined;
    // While the form is open the game hears no key: typing an M or a space only types it.
    const mute = (event: KeyboardEvent) => {
      event.stopPropagation();
      // Not while saving (the buttons are off): a failure would go unreported.
      if (event.type === 'keydown' && event.key === 'Escape' && !form?.querySelector('button')!.disabled) this.saltear();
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
      this.scene.start(final, { rules, ...data });
    };
    this.saltear = () => end();

    const ask = () => {
      status.destroy();
      form = document.createElement('form');
      form.className = 'nombre';
      form.innerHTML = `<label for="nombre">¡Entraste en la tabla con ${pantalla ? `la Pantalla ${pantalla} en ` : ''}${formatTiempo(tiempoMs)}! Tu nombre:</label>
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
            body: JSON.stringify({ nivel, nombre, tiempoMs, pantalla, atunes: rules.atunes }),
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

    api(`?nivel=${nivel}`).then(
      ({ tabla }) => {
        if (closed) return;
        if (entra(tabla, { tiempoMs, pantalla })) ask();
        else end({ tabla });
      },
      () => end({ aviso: SIN_TABLA }),
    );
  }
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
