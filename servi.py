"""Server statico per provare la console in locale.

Come `python3 -m http.server`, con una differenza: la coda delle
connessioni in attesa è lunga 128 invece di 5. Con la coda di serie, su
macOS, quando Chrome chiede insieme i quindici moduli di main.js qualche
connessione viene resettata; il modulo che manca non dà errore e la
pagina resta bianca.

    python3 servi.py                  # http://127.0.0.1:8925/
    python3 servi.py --rete           # anche dal telefono sulla stessa rete
"""

import argparse
import functools
import http.server
from pathlib import Path


class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128


def main() -> None:
    opzioni = argparse.ArgumentParser(description='Serve la console in locale.')
    opzioni.add_argument('--porta', type=int, default=8925)
    opzioni.add_argument('--rete', action='store_true',
                         help='ascolta su tutte le interfacce, per provare dal telefono')
    a = opzioni.parse_args()

    cartella = Path(__file__).resolve().parent
    indirizzo = '0.0.0.0' if a.rete else '127.0.0.1'
    gestore = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(cartella))
    print(f'Console su http://{indirizzo}:{a.porta}/  (Ctrl-C per fermare)')
    Server((indirizzo, a.porta), gestore).serve_forever()


if __name__ == '__main__':
    main()
