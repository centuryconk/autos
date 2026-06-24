import { useState } from 'react';

// Isla React. SOLO habla con /api/chat — nunca con Gemini directo.
// La key de IA vive en el backend; este componente jamás la ve.
interface Msg {
  rol: 'usuario' | 'bot';
  texto: string;
}

export default function ChatWidget() {
  const [mensajes, setMensajes] = useState<Msg[]>([
    { rol: 'bot', texto: '¡Hola! 👋 ¿Qué auto estás buscando?' },
  ]);
  const [input, setInput] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar() {
    const texto = input.trim();
    if (!texto || cargando) return;
    setMensajes((m) => [...m, { rol: 'usuario', texto }]);
    setInput('');
    setCargando(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensaje: texto }),
      });
      const json = await res.json();
      const respuesta = json.ok ? json.data.respuesta : 'Estamos con demora, te respondemos enseguida.';
      setMensajes((m) => [...m, { rol: 'bot', texto: respuesta }]);
    } catch {
      setMensajes((m) => [...m, { rol: 'bot', texto: 'Ups, no pudimos responder. Probá de nuevo.' }]);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="chat-widget">
      <div className="chat-historial">
        {mensajes.map((m, i) => (
          <p key={i} className={`msg msg-${m.rol}`}>{m.texto}</p>
        ))}
      </div>
      <div className="chat-input">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && enviar()}
          placeholder="Escribí tu consulta..."
          aria-label="Mensaje"
        />
        <button onClick={enviar} disabled={cargando}>
          {cargando ? '...' : 'Enviar'}
        </button>
      </div>
    </div>
  );
}
