# El Lab, explicado

**Pendiente.** Se escribe cuando exista el Lab (etapa 7, después del lanzamiento del portfolio) y se actualiza en cada subetapa, en el mismo PR que el código. Ver «Cambio de plan (2026-12-03)» en `docs/etapa-7-plan.md`.

Para qué sirve: el Go lo escribe Claude Code, así que este documento es lo que le permite a Alejo entender y defender la arquitectura en una entrevista. Lenguaje simple, sin dar nada por sabido.

## Lo que va a tener

1. **Qué problema resuelve.** La lista de lo que cambiaría del case study de Solution: pedido e ítems en una transacción, webhooks guardados antes de confirmarse, envíos inciertos reconciliados y no adivinados.
2. **El recorrido de un pedido, paso a paso.** Desde que el navegador abre una corrida hasta el último evento del stream, con un diagrama.
3. **Cada decisión, con su porqué y lo que se descartó.** SQLite en memoria por corrida, streaming NDJSON sobre `fetch`, biblioteca estándar en vez de frameworks, leases con token de dueño, reintentos con reconciliación, presupuesto de recursos.
4. **Qué es simulado y qué es real.** Mercado Pago y Correo son simuladores; el pipeline es código real.
5. **Preguntas de entrevista y cómo responderlas.** Por ejemplo: «¿Qué pasa si el webhook llega dos veces?», «¿Y si el carrier crea el envío pero la respuesta se pierde?», «¿Por qué no Postgres?», «¿Cómo evitás que una corrida se coma la máquina?».
6. **Qué haría distinto con más tiempo.**
7. **Glosario.** Idempotencia, lease, backoff, inbox, reconciliación, NDJSON, contexto con cancelación.
