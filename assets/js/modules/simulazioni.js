/* Segnaposto: la lobby vera arriva col Task 6. */
import { el } from '../core/dom.js';

export function render() {
  return el('div.view', {}, [el('h2', { text: 'Simulazioni' })]);
}
