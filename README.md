# Taller: Consumo de API REST con HttpClient y RxJS (PokéAPI)

Aplicación Angular v19 que consume la [PokéAPI](https://pokeapi.co/docs/v2) y muestra un listado
de Pokémon con imagen, nombre y detalles (altura, peso, experiencia base, tipos y habilidades).

## Reto técnico resuelto

El endpoint de listado (`/pokemon?limit=&offset=`) solo devuelve `name` y `url` por cada
Pokémon. Para obtener el detalle completo, el servicio (`pokemon.service.ts`) encadena:

1. **`switchMap`**: toma la respuesta del listado y dispara las peticiones de detalle.
2. **`forkJoin`**: ejecuta en paralelo una petición GET por cada `url` del listado y espera a
   que todas respondan.
3. **`map`**: transforma el arreglo de respuestas crudas de la API en el modelo `Pokemon[]` que
   consume la interfaz.
4. **`catchError`**: captura errores de red o 404 y los convierte en un mensaje legible para la UI.

Todo esto ocurre dentro de un único `pipe()`, sin suscripciones anidadas ni `async/await`.

## Estructura del proyecto

```
src/app/
├── app.module.ts                 # Módulo raíz, registra HttpClientModule
├── app.component.ts              # Componente raíz
├── models/pokemon.model.ts       # Interfaces tipadas (lista, detalle y modelo de UI)
├── services/pokemon.service.ts   # Lógica RxJS de consumo de la API
└── components/pokemon-list/      # Componente de lista (tarjetas, loading, error)
```

## Funcionalidades

### Obligatorias
- [x] `HttpClientModule` registrado en el módulo raíz.
- [x] Interfaces TypeScript completas, sin `any`.
- [x] Servicio con `switchMap` + `forkJoin` + `map` en el mismo pipe.
- [x] Componente de lista suscrito en `ngOnInit`, con `*ngFor`, estado de carga y de error.

### Opcionales implementadas
- [x] **Paginación**: botones "Anterior" / "Siguiente" que modifican `offset` y vuelven a
      consultar el listado.
- [x] **Búsqueda con debounce**: campo de texto con `debounceTime(400)` + `distinctUntilChanged`
      + `switchMap` que consulta por nombre o id exacto.

### Opcionales no implementadas (posible extensión futura)
- [ ] Detalle de tipo al seleccionar un tipo de Pokémon.
- [ ] Caché con `shareReplay(1)`.
- [ ] Comparador de dos Pokémon con `forkJoin`.

## Cómo ejecutar el proyecto

Requisitos: Node.js 18+ y npm.

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar el servidor de desarrollo
npm start
```

La aplicación queda disponible en `http://localhost:4200`.

## Notas de implementación

- No se usa `any` en ningún archivo; los tipos de las respuestas de la PokéAPI están modelados
  en `pokemon.model.ts`.
- El manejo de errores se hace tanto en el `pipe` del servicio (`catchError`) como en la
  propiedad `error` de la suscripción del componente, mostrando el mensaje en pantalla con un
  botón de "Reintentar".
- El campo de búsqueda reutiliza el mismo `Subject` + `switchMap` para evitar condiciones de
  carrera cuando el usuario escribe rápido.
